import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Eye } from './Icons';
import { API_URL } from '../config/config';

const ProductCard = ({ product, addToCart }) => {
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  const mappedProduct = {
    id: product.ProductId,
    name: product.ProductName,
    image: product.MainImageUrl ? `${API_URL}${product.MainImageUrl}` : '/placeholder.jpg',
    category: product.CategoryName || 'Sin categoría',
    price: parseFloat(product.MinPriceDiscount || 0),
    inStock: product.Stock > 0,
  };

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        //const res = await fetch(`https://uruenateam.com/api/reviews/${mappedProduct.id}`);
        const res = await fetch(`${API_URL}/api/reviews/${mappedProduct.id}`);
        if (!res.ok) throw new Error('Error al cargar reseñas');
        const data = await res.json();
        setAverageRating(data.data.averageRating || 0);
        setReviewCount((data.data.reviews || []).length);
      } catch (error) {
        console.error('Error cargando reviews:', error);
      }
    };

    fetchReviews();
  }, [mappedProduct.id]);

  return (
    <Link to={`/product/${mappedProduct.id}`} className="product-card-link">
      <div className="product-card">
        <div className="product-image-card">
          <img src={mappedProduct.image} alt={mappedProduct.name}/>


          {/* Etiqueta de stock */}
          <div className="stock-badge">
            <span className={mappedProduct.inStock ? 'in-stock' : 'out-stock'}>
              {mappedProduct.inStock ? 'Disponible' : 'Agotado'}
            </span>
          </div>
        </div>

        <div className="product-info-card">
          <div className="product-details-card">
            <h3 className="product-name-card">{mappedProduct.name}</h3>
            <div className="product-rating">
              <div className="stars">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < Math.round(averageRating) ? 'star-filled' : 'star-empty'}
                  />
                ))}
              </div>
              <span className="review-count">({reviewCount})</span>
            </div>
          </div>

          <div className="product-footer">
            <div className="product-price">
              ${mappedProduct.price.toLocaleString('es-CO')}
            </div>
            {/*<button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart({
                  id: product.ProductId,
                  name: product.ProductName,
                  image: product.Image_url || '/placeholder.jpg',
                  price: parseFloat(product.MinPriceDiscount || 0),
                  quantity: 1
                });
              }}
              disabled={!mappedProduct.inStock}
              className="add-to-cart-btn"
            >
              {mappedProduct.inStock ? 'Agregar' : 'Agotado'}
            </button>*/}
          </div>
        </div>
      </div>
    </Link>
    
  );
};

export default ProductCard;
