import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { API_URL } from '../config/config';
import { jwtDecode } from 'jwt-decode';

const getLoggedUser = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    return decoded;
  } catch (e) {
    console.error('Error decoding token:', e);
    return null;
  }
};

const ProductDetail = ({ addToCart }) => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const user = getLoggedUser();
  const [hasUserReviewed, setHasUserReviewed] = useState(false);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');

  const [details, setDetails] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);
  const [availableFlavors, setAvailableFlavors] = useState([]);
  const [price, setPrice] = useState(0);
  const [currentStock, setCurrentStock] = useState(0);
  
  // ✅ NUEVO: Estado para saber si el producto tiene variantes
  const [hasVariants, setHasVariants] = useState(false);

  // Estados para las imágenes
  const [allImages, setAllImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Estados para el formulario de reseña
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: '',
    reviewerName: ''
  });

  // Función para verificar si el usuario ya ha hecho una reseña
  const checkUserReview = (reviewsList, userName) => {
    if (!userName || !reviewsList || reviewsList.length === 0) return false;
    return reviewsList.some(r => r.Reviewer_name === userName);
  };

  useEffect(() => {
    const fetchProductAndReviews = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products/${id}`);
        if (!res.ok) throw new Error('Producto no encontrado');
        const data = await res.json();

        const productData = data.data;
        //console.log('Producto cargado en ProductDetail:', productData);

        // FILTRAR detalles que tienen datos completos (no los de solo imagen)
        const validDetails = productData.Details.filter(detail => 
          detail.SizeS_id !== null && 
          detail.Flavor_id !== null && 
          detail.SizeName !== null && 
          detail.FlavorName !== null
        );

        // Obtener TODAS las imágenes (incluye las de solo imagen y las de detalles)
        const allImageUrls = productData.Details
          .filter(detail => detail.Image_url) // Solo los que tienen imagen
          .map(detail => `${API_URL}${detail.Image_url.startsWith('/') ? '' : '/'}${detail.Image_url}`)
          .filter((url, index, array) => array.indexOf(url) === index); // Eliminar duplicados

        // Obtener sabores únicos de detalles válidos
        const uniqueFlavors = [
          ...new Map(validDetails.map(item => [item.Flavor_id, { id: item.Flavor_id, name: item.FlavorName }])).values()
        ];

        // Obtener tamaños únicos de detalles válidos
        const uniqueSizes = [
          ...new Map(validDetails.map(item => [item.SizeS_id, { id: item.SizeS_id, name: item.SizeName }])).values()
        ];

        setDetails(validDetails);
        setAllImages(allImageUrls);
        setAvailableFlavors(uniqueFlavors);
        setAvailableSizes(uniqueSizes);

        // ✅ DETERMINAR SI EL PRODUCTO TIENE VARIANTES
        const productHasVariants = uniqueFlavors.length > 0 && uniqueSizes.length > 0;
        setHasVariants(productHasVariants);

        // ✅ CONFIGURAR PRECIO Y STOCK INICIAL
        let initialPrice = 0;
        let initialStock = 0;

        if (productHasVariants && validDetails.length > 0) {
          // Si tiene variantes, usar la primera combinación
          const initialFlavorId = uniqueFlavors[0].id;
          const initialSizeId = uniqueSizes[0].id;
          
          setSelectedFlavor(initialFlavorId);
          setSelectedSize(initialSizeId);

          const initialDetail = validDetails.find(d => 
            d.Flavor_id === initialFlavorId && d.SizeS_id === initialSizeId
          );
          
          if (initialDetail) {
            initialPrice = parseFloat(initialDetail.Price_discount || initialDetail.Price || 0);
            initialStock = initialDetail.DetailStock || 0;
          }
        } else {
          // === CAMBIO: SI NO TIENE VARIANTES, TOMAR EL ÚLTIMO DETALLE (Id más alto) SI EXISTE ===
          const noVariantDetails = (productData.Details || []).filter(d => 
            (d.SizeS_id === null || d.SizeS_id === undefined) &&
            (d.Flavor_id === null || d.Flavor_id === undefined)
          );

          if (noVariantDetails.length > 0) {
            // Buscar el detalle con Id más alto (compatibilizar con campos Id o DetailId)
            const lastDetail = noVariantDetails.reduce((prev, curr) => {
              const prevId = Number(prev.Id ?? prev.DetailId ?? 0);
              const currId = Number(curr.Id ?? curr.DetailId ?? 0);
              return currId > prevId ? curr : prev;
            }, noVariantDetails[0]);

            initialPrice = parseFloat(lastDetail.Price_discount || lastDetail.Price || productData.MinPriceDiscount || productData.Price || 0);
            initialStock = Number(lastDetail.DetailStock ?? lastDetail.Stock ?? productData.Stock ?? 0);
          } else {
            // Si no hay detalles sin variantes, usar datos generales del producto
            initialPrice = parseFloat(productData.MinPriceDiscount || productData.Price || 0);
            initialStock = parseInt(productData.Stock || 0);
          }
        }

        setPrice(initialPrice);
        setCurrentStock(initialStock);

        setProduct({
          id: productData.ProductId,
          name: productData.ProductName,
          description: productData.Description,
          price: initialPrice,
          image: allImageUrls[0] || '/placeholder.jpg',
          stock: initialStock,
          category: productData.CategoryName || 'Sin categoría',
          flavors: uniqueFlavors,
          sizes: uniqueSizes
        });

        //console.log('Valid details:', validDetails);
       // console.log('All images:', allImageUrls);
       // console.log('Has variants:', productHasVariants);
       // console.log('Initial price:', initialPrice);
       // console.log('Initial stock:', initialStock);

        // Obtener reseñas
        const reviewsRes = await fetch(`${API_URL}/api/reviews/${id}`);
        if (reviewsRes.ok) {
          const reviewsData = await reviewsRes.json();
          const reviewsList = reviewsData.data.reviews || [];
          setReviews(reviewsList);
          setAverageRating(reviewsData.data.averageRating || 0);
          
          if (user && user.name) {
            const alreadyReviewed = checkUserReview(reviewsList, user.name);
            setHasUserReviewed(alreadyReviewed);

            if (!alreadyReviewed) {
              setNewReview(prev => ({ ...prev, reviewerName: user.name }));
            }
          }
        }
      } catch (err) {
        console.error(err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProductAndReviews();
  }, [id, user?.name]);

  const handleFlavorChange = (flavorId) => {
    setSelectedFlavor(flavorId);
    
    // Buscar el primer tamaño disponible para este sabor
    const sizesForFlavor = details
      .filter(d => d.Flavor_id === flavorId)
      .map(d => ({ id: d.SizeS_id, name: d.SizeName }));

    if (sizesForFlavor.length > 0) {
      const defaultSizeId = sizesForFlavor[0].id;
      setSelectedSize(defaultSizeId);
      
      const selectedDetail = details.find(d => 
        d.Flavor_id === flavorId && d.SizeS_id === defaultSizeId
      );
      
      if (selectedDetail) {
        setPrice(parseFloat(selectedDetail.Price_discount || selectedDetail.Price || 0));
        setCurrentStock(selectedDetail.DetailStock || 0);
      }
    } else {
      setSelectedSize('');
      setPrice(0);
      setCurrentStock(0);
    }
  };

  const handleSizeChange = (sizeId) => {
    setSelectedSize(sizeId);
    
    const selectedDetail = details.find(d => 
      d.Flavor_id === selectedFlavor && d.SizeS_id === sizeId
    );
    
    if (selectedDetail) {
      setPrice(parseFloat(selectedDetail.Price_discount || selectedDetail.Price || 0));
      setCurrentStock(selectedDetail.DetailStock || 0);
    } else {
      setPrice(0);
      setCurrentStock(0);
    }
  };

  // ✅ NUEVA FUNCIÓN handleAddToCart MEJORADA
  const handleAddToCart = () => {
    // Si el producto tiene variantes, validar que estén seleccionadas
    if (hasVariants && (!selectedSize || !selectedFlavor)) {
      alert('Por favor selecciona un tamaño y un sabor');
      return;
    }
    
    if (currentStock <= 0) {
      alert('Este producto está agotado');
      return;
    }

    let productToAdd = {
      ...product,
      price: price,
      stock: currentStock
    };

    // Solo agregar info de variantes si el producto las tiene
    if (hasVariants) {
      const selectedDetail = details.find(d => 
        d.Flavor_id === selectedFlavor && d.SizeS_id === selectedSize
      );

      productToAdd = {
        ...productToAdd,
        selectedSize,
        selectedFlavor,
        detailId: selectedDetail?.DetailId
      };
    }

    addToCart(productToAdd);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === allImages.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? allImages.length - 1 : prev - 1
    );
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`star ${i <= rating ? 'star-filled' : 'star-empty'}`}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      alert('Debes iniciar sesión para dejar una reseña');
      return;
    }

    if (!newReview.comment.trim()) {
      alert('Por favor escribe un comentario');
      return;
    }

    const userName = user.name || user.username || user.userName;

    if (!userName) {
      alert('Error: No se pudo obtener el nombre del usuario');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      const reviewData = {
        Product_id: parseInt(id),
        Rating: newReview.rating,
        Review_text: newReview.comment,
        Reviewer_name: userName
      };

      //console.log('Sending review data:', reviewData);

      const response = await fetch(`${API_URL}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reviewData)
      });

      const result = await response.json();
      //console.log('Review response:', result);

      if (response.ok && (result.success || result.message === 'Review created successfully')) {
        const reviewsRes = await fetch(`${API_URL}/api/reviews/${id}`);
        if (reviewsRes.ok) {
          const reviewsData = await reviewsRes.json();
          const reviewsList = reviewsData.data.reviews || [];
          setReviews(reviewsList);
          setAverageRating(reviewsData.data.averageRating || 0);
          setHasUserReviewed(checkUserReview(reviewsList, userName));
        }
        
        setNewReview({ rating: 5, comment: '', reviewerName: userName });
        alert('Reseña enviada exitosamente');
      } else {
        console.error('Error response:', result);
        alert(result.message || 'Error al enviar la reseña');
      }
    } catch (error) {
      console.error('Error al enviar reseña:', error);
      alert('Error al enviar la reseña');
    }
  };
  
  const handleDeleteReview = async (reviewId) => {
    const token = localStorage.getItem('token');
    const confirmed = window.confirm("¿Seguro que deseas eliminar tu reseña?");
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_URL}/api/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        const updatedReviews = reviews.filter(r => r.Id !== reviewId);
        setReviews(updatedReviews);
        
        const userName = user.name || user.username || user.userName;
        setHasUserReviewed(checkUserReview(updatedReviews, userName));
        setNewReview({ rating: 5, comment: '', reviewerName: userName });
        
        alert('Reseña eliminada exitosamente');
      } else {
        alert(data.message || "Error al eliminar reseña");
      }
    } catch (error) {
      console.error('Error al eliminar reseña:', error);
      alert("Error al conectar con el servidor");
    }
  };

  if (loading) return <div className="container">Cargando producto...</div>;
  if (!product) return <div className="container">Producto no encontrado</div>;

  return (
    <div className="product-detail-container">
      {/* Sección principal del producto */}
      <div className="product-detail-content">
        {/* Galería de imágenes mejorada */}
        <div className="product-image-section">
          <div className="image-gallery">
            {allImages.length > 0 ? (
              <>
                <div className="main-image-container">
                  <img 
                    src={allImages[currentImageIndex]} 
                    alt={`${product.name} - Imagen ${currentImageIndex + 1}`}
                    className="main-image"
                    onError={(e) => {
                      e.target.src = '/placeholder.jpg';
                    }}
                  />
                  {allImages.length > 1 && (
                    <>
                      <button 
                        className="nav-button nav-button-prev" 
                        onClick={prevImage}
                        aria-label="Imagen anterior"
                      >
                        <ChevronLeft size={24} />
                      </button>
                      <button 
                        className="nav-button nav-button-next" 
                        onClick={nextImage}
                        aria-label="Siguiente imagen"
                      >
                        <ChevronRight size={24} />
                      </button>
                      <div className="image-counter">
                        {currentImageIndex + 1} / {allImages.length}
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="main-image-container">
                <img 
                  src="/placeholder.jpg" 
                  alt={product.name}
                  className="main-image"
                />
              </div>
            )}
          </div>
        </div>

        {/* Info del producto */}
        <div className="product-info-section">
          <h1><span className="title-gold">{product.name}</span></h1>
          <div className="product-rating">
            <div className="rating-stars">
              {renderStars(Math.round(averageRating))}
            </div>
            <span className="rating-count">({reviews.length} opiniones)</span>
          </div>
          <p><strong className="title-gold">Descripción:</strong> {product.description}</p>

          {/* ✅ SELECTORES SOLO SI HAY VARIANTES */}
          {hasVariants && (
            <div className="selectors">
              {availableFlavors.length > 0 && (
                <div className="selector">
                  <label htmlFor="flavor">Sabor:</label>
                  <select 
                    id="flavor" 
                    value={selectedFlavor} 
                    onChange={e => handleFlavorChange(parseInt(e.target.value))}
                  >
                    {availableFlavors.map(flavor => (
                      <option key={flavor.id} value={flavor.id}>{flavor.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <br />

              {availableSizes.length > 0 && (
                <div className="selector">
                  <label>Tamaño:</label>
                  <div className="size-buttons">
                    {availableSizes.map((size) => {
                      // Verificar si esta combinación está disponible
                      const isAvailable = details.some(d => 
                        d.Flavor_id === selectedFlavor && 
                        d.SizeS_id === size.id && 
                        d.DetailStock > 0
                      );

                      return (
                        <button
                          key={size.id}
                          className={`size-button ${selectedSize === size.id ? 'active' : ''} ${!isAvailable ? 'disabled' : ''}`}
                          onClick={() => isAvailable && handleSizeChange(size.id)}
                          disabled={!isAvailable}
                          title={!isAvailable ? 'No disponible' : ''}
                        >
                          {size.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ✅ MENSAJE INFORMATIVO SI NO HAY VARIANTES */}
          {!hasVariants && (
            <div className="no-variants-info">
              <p style={{ color: '#666', fontStyle: 'italic' }}>
                Este producto no tiene variantes de sabor o tamaño.
              </p>
            </div>
          )}
        </div>

        {/* Precio y botón */}
        <div className="purchase-section">
          <div className="price-main">
            {(() => {
              if (hasVariants) {
                const detail = details.find(d => 
                  d.Flavor_id === selectedFlavor && d.SizeS_id === selectedSize
                );

                if (detail) {
                  const original = parseFloat(detail.Price);
                  const discount = parseFloat(detail.Price_discount);

                  return (
                    <>
                      {original > discount && (
                        <span className="price-original" style={{ 
                          textDecoration: 'line-through', 
                          color: '#888', 
                          marginRight: '10px' 
                        }}>
                          ${original.toFixed(2)}
                        </span>
                      )}
                      <span className="price-discounted">
                        ${discount.toFixed(2)}
                      </span>
                    </>
                  );
                }
              }
              
              // ✅ MOSTRAR PRECIO PARA PRODUCTOS SIN VARIANTES
              return (
                <span className="price-discounted">
                  ${price.toFixed(2)}
                </span>
              );
            })()}
          </div>

          <div className="stock-info">
            {currentStock > 0 ? `Disponible (${currentStock} en stock)` : "Agotado"}
          </div>
          
          {/* ✅ LÓGICA MEJORADA PARA EL BOTÓN */}
          {currentStock > 0 ? (
            hasVariants ? (
              // Si tiene variantes, verificar que estén seleccionadas
              selectedSize && selectedFlavor ? (
                <button className="btn-primary add-to-cart-btn" onClick={handleAddToCart}>
                  Agregar al Carrito
                </button>
              ) : (
                <button className="btn-primary add-to-cart-btn" disabled>
                  Selecciona opciones
                </button>
              )
            ) : (
              // Si no tiene variantes, permitir agregar directamente
              <button className="btn-primary add-to-cart-btn" onClick={handleAddToCart}>
                Agregar al Carrito
              </button>
            )
          ) : (
            <button className="btn-primary add-to-cart-btn" disabled>
              Agotado
            </button>
          )}
        </div>
      </div>
      <br />

      {/* Sección de reviews */}
      <div className="reviews-section container">
        <h2 className="reviews-title">Reseñas de clientes</h2>
        
        {/* Formulario para nueva reseña */}
        {user ? (
          hasUserReviewed ? (
            <div className="user-has-reviewed">
              <p>Ya has enviado una reseña para este producto. Puedes eliminarla si deseas escribir una nueva.</p>
            </div>
          ) : (
            <form onSubmit={handleReviewSubmit} className="review-form">
              <div className="form-row">
                <input
                  type="text"
                  value={newReview.reviewerName}
                  disabled
                  readOnly
                />
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map(star => (
                    <span
                      key={star}
                      className={`star ${star <= newReview.rating ? 'filled' : 'empty'}`}
                      onClick={() => setNewReview({...newReview, rating: star})}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
              <textarea
                placeholder="Escribe tu reseña aquí..."
                value={newReview.comment}
                onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                rows="3"
                required
              />
              <button type="submit" className="btn-primary add-to-cart-btn">Enviar reseña</button>
            </form>
          )
        ) : (
          <p><strong>Inicia sesión para dejar una reseña.</strong></p>
        )}

        {reviews.length > 0 ? (
          <ul className="reviews-list">
            {reviews.map((review) => (
              <li key={review.Id} className="review-item">
                <div className="review-header">
                  <div className="reviewer-info">
                    <strong>{review.Reviewer_name || "Anónimo"}</strong>
                    <div className="review-stars">
                      {renderStars(review.Rating)}
                    </div>
                  </div>
                  {review.Is_verified && <span className="verified-badge">Compra verificada</span>}
                </div>
                <p className="review-text">{review.Review_text}</p>

                {user && user.name && review.Reviewer_name === user.name && (
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteReview(review.Id)}
                  >
                    Eliminar mi reseña
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay reseñas para este producto aún.</p>
        )}
      </div><br />
    </div>
  );
};

export default ProductDetail;
