import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { API_URL } from '../config/config';

const ProductsPage = ({ categories, selectedCategory, setSelectedCategory, addToCart }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
            //const res = await fetch('https://uruenateam.com/api/products');
            const res = await fetch(`${API_URL}/api/products`);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
              const mappedProducts = json.data.map(product => ({
                id: product.ProductId,
                name: product.ProductName,
                price: parseFloat(product.MinPriceDiscount || product.Price || 0),
                image: product.MainImageUrl ? `${API_URL}${product.MainImageUrl}` : '/placeholder.jpg',
                inStock: product.Stock > 0,
                rating: parseFloat(product.averageRating || 0),
                reviews: product.totalReviews || 0,
                category: product.Category_id || 'uncategorized',
                ...product
              }));
             // console.log('Productos mapeados:', mappedProducts);
              setProducts(mappedProducts);
            } else {
              console.error('Respuesta inesperada del backend:', json);
            }
          } catch (err) {
            console.error('Error al obtener productos:', err);
          } finally {
            setLoading(false);
          }
        };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter(product => {
    return selectedCategory === 'all' || product.Category_id === selectedCategory;
  });

  return (
    <div className="products-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">
            NUESTROS <span className="title-gold">PRODUCTOS</span>
          </h1>
          <p className="page-description">
            Descubre nuestra selección premium de suplementos.
          </p>
        </div>

        {/* Filtros */}
        <div className="filters">
          <div className="categories">

            <button
            key="all"
            onClick={() => setSelectedCategory('all')}
            className={`category-btn ${selectedCategory === 'all' ? 'active' : ''}`}
          >
            Todos
          </button>

            {categories.map(category => (
              <button
                key={category.id} // 👈 minúscula
                onClick={() => setSelectedCategory(category.id)} // 👈 minúscula
                className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
              >
                {category.name} {/* 👈 minúscula */}
              </button>
            ))}
          </div>
        </div>

        {/* Productos */}
        <div className="products-grid">
          {filteredProducts.map(product => (
            <ProductCard
              key={product.ProductId}
              product={product}
              addToCart={addToCart}
            />
          ))}
        </div>

        {loading && <p className="loading">Cargando productos...</p>}

        {!loading && filteredProducts.length === 0 && (
          <div className="no-products">
            <div className="no-products-title">No se encontraron productos</div>
            <p className="no-products-text">Intenta con otros filtros o términos de búsqueda</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
