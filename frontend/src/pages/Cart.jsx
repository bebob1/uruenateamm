import React, { useEffect, useState, useMemo } from "react";
import { Link } from 'react-router-dom';
import { Trash } from '../components/Icons';
import { API_URL } from '../config/config';

const Cart = ({ cartItems, updateCartQuantity, removeFromCart, clearCart }) => {
  const [sendfree, setSendFree] = useState(null);
  const [send, setSend] = useState(null);

  useEffect(() => {
    // Simulación de llamada API para obtener valores
    async function fetchConfig() {
      try {
        const response = await fetch(`${API_URL}/api/site-config`); // tu endpoint real
        const data = await response.json();
        setSendFree(data.Send_free);
        setSend(data.Send);
      } catch (error) {
        console.error('Error al cargar configuración:', error);
      }
    }

    fetchConfig();
  }, []);

const cartCalculations = useMemo(() => {
  if (sendfree === null || send === null) {
    // Si aún no tenemos datos de la API
    return {
      subtotal: 0,
      shipping: 0,
      total: 0,
      itemCount: 0
    };
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= sendfree ? 0 : send;
  const total = subtotal + shipping;

  return {
    subtotal,
    shipping,
    total,
    itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0)
  };
}, [cartItems, sendfree, send]); // 👈 ahora escucha cambios de sendfree y send


const handleLogout = () => {
  const confirm = window.confirm("¿Estás seguro de que deseas cerrar sesión?");
  if (confirm) {
    localStorage.removeItem("token");
    window.location.href = "/";
  }
};
  const formatPrice = (price) => {
    return `$${price.toLocaleString('es-CO')}`;
  };

  if (cartItems.length === 0) {
    return (
      <div className="hero">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Tu carrito está vacío</h2>
            <p>Agrega algunos productos increíbles para comenzar</p>
            <Link to="/productos" className="btn-primary">Explorar Productos</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hero">
      <div className="container">
        <div className="cart-header">
          <h1>
            <span className="title-gold">Carrito de Compras</span>
            <span className="cart-count">({cartCalculations.itemCount} productos)</span>
          </h1>
          {/*<button className="btn-secondary clear-cart-btn" onClick={clearCart}>Vaciar Carrito</button>*/}
        </div>

        <div className="cart-layout">
          <div className="cart-items-section">
            <div className="cart-items-header"><h3>Productos</h3></div>
            <div className="cart-items-list">
              {cartItems.map((item) => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-image">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="cart-item-details">
                    <h4 className="cart-item-name">{item.name}</h4>
                    <p className="cart-item-options">
                      Tamaño: {item.selectedSize} | Sabor: {item.selectedFlavor}
                    </p>
                    <div className="cart-item-price">
                      <span className="current-price">{formatPrice(item.price)}</span>
                    </div>
                  </div>

                  <div className="cart-item-controls">
                    <div className="quantity-controls">
                      <button
                        className="quantity-btn"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >-</button>
                      <span className="quantity-display">{item.quantity}</span>
                      <button
                        className="quantity-btn"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      >+</button>
                    </div>

                    <div className="item-total">
                      {formatPrice(item.price * item.quantity)}
                    </div>

                    <button
                      className="remove-item-btn"
                      onClick={() => removeFromCart(item.id)}
                      title="Eliminar producto"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resumen del pedido */}
          <div className="cart-summary-section">
            <div className="cart-summary">
              <h3>Resumen del Pedido</h3>

              <div className="price-breakdown">
                <div className="price-row">
                  <span>Subtotal ({cartCalculations.itemCount} productos)</span>
                  <span>{formatPrice(cartCalculations.subtotal)}</span>
                </div>

                <div className="price-row">
  <span>Envío</span>
  <span>
    {cartCalculations.shipping === 0 
      ? <span className="free-shipping">GRATIS</span> 
      : formatPrice(cartCalculations.shipping)}
  </span>
</div>

{cartCalculations.subtotal < sendfree && (
  <p className="free-shipping-notice">
    Agrega {formatPrice(sendfree - cartCalculations.subtotal)} más para envío gratis
  </p>
)}


                <div className="price-row total">
                  <span><strong>Total</strong></span>
                  <span><strong>{formatPrice(cartCalculations.total)}</strong></span>
                </div>
              </div>

              <div className="shipping-info">
                <h4>Información de Entrega</h4>
                <p><strong>Entrega estimada:</strong> 3-5 días hábiles</p>
                <p><strong>Destino:</strong> Colombia</p>
                {cartCalculations.subtotal < 100000 && (
                  <p className="free-shipping-notice">
                    Agrega {formatPrice(100000 - cartCalculations.subtotal)} más para envío gratis
                  </p>
                )}
              </div>

              <div className="cart-actions">
                <Link to="/checkout" className="btn-primary checkout-btn-cart">
                  Proceder al Pago
                </Link>
                <Link to="/productos" className="btn-secondary continue-shopping-btn">
                  Seguir Comprando
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
