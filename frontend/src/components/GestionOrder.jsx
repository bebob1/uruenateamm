import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Package, User, MapPin, Calendar, DollarSign, Filter, Search, ChevronDown, Phone, ShoppingBag, X, Eye } from 'lucide-react';
import { API_URL } from '../config/config';

const validStates = ['En proceso', 'Despachado', 'En transito', 'Entregado'];

const stateStyles = {
  'En proceso': { bg: 'rgba(251, 191, 36, 0.1)', color: '#f59e0b', border: '#f59e0b' },
  'Despachado': { bg: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', border: '#3b82f6' },
  'En transito': { bg: 'rgba(139, 69, 19, 0.1)', color: '#8b4513', border: '#8b4513' },
  'Entregado': { bg: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', border: '#22c55e' }
};

// Componente Modal para mostrar productos
const ProductsModal = ({ isOpen, onClose, orderId, orderInfo }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrderProducts();
    }
  }, [isOpen, orderId]);

  const fetchOrderProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/orders/${orderId}/products`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        setProducts(json.data.products);
      } else {
        setError(json.message || 'Error al cargar productos');
      }
    } catch (err) {
      console.error(err);
      setError('Error al cargar los productos de la orden');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(parseFloat(price));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <ShoppingBag size={24} />
            <div>
              <h2>Productos de la Orden #{orderId}</h2>
              <p>{orderInfo?.Name_user}</p>
            </div>
          </div>
          <button onClick={onClose} className="close-button">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="loading-products">
              <div className="spinner"></div>
              <p>Cargando productos...</p>
            </div>
          ) : error ? (
            <div className="error-products">
              <AlertCircle size={48} />
              <p>{error}</p>
            </div>
          ) : products.length === 0 ? (
            <div className="no-products">
              <Package size={48} />
              <p>No se encontraron productos en esta orden</p>
            </div>
          ) : (
            <div className="products-list">
              {products.map((product, index) => (
                <div key={index} className="product-item">
                  <div className="product-image">
                    {product.Image_url ? (
                      <img 
                        src={product.Image_url} 
                        alt={product.Alt_text || product.product_name}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className="placeholder-image">
                      <Package size={32} />
                    </div>
                  </div>
                  
                  <div className="product-info">
                    <h3>{product.product_name}</h3>
                    {product.product_description && (
                      <p className="product-description">{product.product_description}</p>
                    )}
                    
                    <div className="product-details">
                      {product.category_name && (
                        <span className="product-tag">Categoría: {product.category_name}</span>
                      )}
                      {product.size_name && (
                        <span className="product-tag">Tamaño: {product.size_name}</span>
                      )}
                      {product.flavor_name && (
                        <span className="product-tag">Sabor: {product.flavor_name}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="product-pricing">
                    <div className="quantity">Cantidad: {product.Quantity}</div>
                    <div className="price">
                      {product.Price_discount && product.Price_discount < product.Price ? (
                        <div>
                          <span className="original-price">{formatPrice(product.Price)}</span>
                          <span className="discount-price">{formatPrice(product.Price_discount)}</span>
                          {product.Discount && (
                            <span className="discount-percent">-{(product.Discount * 100).toFixed(0)}%</span>
                          )}
                        </div>
                      ) : (
                        <span className="current-price">{formatPrice(product.Price)}</span>
                      )}
                    </div>
                    <div className="subtotal">
                      Subtotal: {formatPrice(product.subtotal)}
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="order-summary">
                <div className="summary-row">
                  <span>Total de productos: {products.reduce((sum, p) => sum + p.Quantity, 0)}</span>
                </div>
                <div className="summary-row total">
                  <span>Total de la orden: {formatPrice(products.reduce((sum, p) => sum + parseFloat(p.subtotal), 0))}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function GestionOrder() {
  const [orders, setOrders] = useState([]);
  const [paidOrders, setPaidOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterState, setFilterState] = useState('Todos');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [productsModal, setProductsModal] = useState({ isOpen: false, orderId: null, orderInfo: null });

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (json.success) {
          setOrders(json.data);
          setFilteredOrders(json.data);
        } else {
          throw new Error(json.message || 'Error al cargar órdenes');
        }
      } catch (err) {
        console.error(err);
        showNotification('error', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  useEffect(() => {
    if (orders.length > 0) {
      const ordersfiltr = orders.filter(order => {
        return order.Payment_status === 'SALE_APPROVED';
      });
      setPaidOrders(ordersfiltr);
    }
  }, [orders]);

  useEffect(() => {
    let filtered = paidOrders.filter(order => {
      const matchesSearch = order.Name_user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.Id?.toString().includes(searchTerm) ||
                           order.Address_user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           order.User_phone?.includes(searchTerm);
      const matchesFilter = filterState === 'Todos' || order.State === filterState;
      return matchesSearch && matchesFilter;
    });

    // Sorting
    filtered.sort((a, b) => {
      let aVal, bVal;
      switch (sortBy) {
        case 'date':
          aVal = new Date(a.Created_at);
          bVal = new Date(b.Created_at);
          break;
        case 'total':
          aVal = parseFloat(a.Total);
          bVal = parseFloat(b.Total);
          break;
        case 'id':
          aVal = a.Id;
          bVal = b.Id;
          break;
        default:
          aVal = a.Name_user;
          bVal = b.Name_user;
      }
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    setFilteredOrders(filtered);
  }, [paidOrders, searchTerm, filterState, sortBy, sortOrder]);

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
  };

  const handleStateChange = async (orderId, newState) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ state: newState })
      });
      const json = await res.json();
      if (json.success) {
        setOrders(orders.map(o => o.Id === orderId ? { ...o, State: newState } : o));
        showNotification('success', 'Estado de orden actualizado exitosamente');
      } else {
        throw new Error(json.message || 'No se pudo actualizar estado');
      }
    } catch (err) {
      console.error(err);
      showNotification('error', err.message);
    }
  };

  const openProductsModal = (orderId, orderInfo) => {
    setProductsModal({ isOpen: true, orderId, orderInfo });
  };

  const closeProductsModal = () => {
    setProductsModal({ isOpen: false, orderId: null, orderInfo: null });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(parseFloat(price));
  };

  if (loading) {
    return (
      <div className="order-management">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Cargando órdenes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-management">
      {/* Notification */}
      {notification.show && (
        <div className={`notification ${notification.type}`}>
          <div className="notification-content">
            {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Products Modal */}
      <ProductsModal
        isOpen={productsModal.isOpen}
        onClose={closeProductsModal}
        orderId={productsModal.orderId}
        orderInfo={productsModal.orderInfo}
      />

      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <div className="header-title">
            <Package size={32} />
            <div>
              <h1>Gestión de Órdenes</h1>
              <p>Administra y actualiza el estado de las órdenes</p>
            </div>
          </div>
          <div className="header-stats">
            <div className="stat-card">
              <span className="stat-number">{paidOrders.length}</span>
              <span className="stat-label">Total Órdenes</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{paidOrders.filter(o => o.State === 'En proceso').length}</span>
              <span className="stat-label">En Proceso</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{paidOrders.filter(o => o.State === 'Entregado').length}</span>
              <span className="stat-label">Entregadas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="controls-section">
        <div className="search-section">
          <div className="search-input-wrapper">
            <Search size={20} />
            <input
              type="text"
              placeholder="Buscar por usuario, ID, dirección o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        
        <div className="filter-section">
          <div className="filter-group">
            <Filter size={20} />
            <select
              value={filterState}
              onChange={(e) => setFilterState(e.target.value)}
              className="filter-select"
            >
              <option value="Todos">Todos los estados</option>
              {validStates.map(state => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>
          
          <div className="sort-group">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="date">Ordenar por Fecha</option>
              <option value="total">Ordenar por Total</option>
              <option value="id">Ordenar por ID</option>
              <option value="user">Ordenar por Usuario</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="sort-direction"
            >
              <ChevronDown size={16} style={{
                transform: sortOrder === 'asc' ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s ease'
              }} />
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="orders-container">
        {filteredOrders.length === 0 ? (
          <div className="no-orders">
            <Package size={64} />
            <h3>No se encontraron órdenes</h3>
            <p>No hay órdenes que coincidan con tu búsqueda</p>
          </div>
        ) : (
          <div className="orders-grid">
            {filteredOrders.map(order => (
              <div key={order.Id} className="order-card">
                <div className="order-header">
                  <div className="order-id">
                    <Package size={16} />
                    <span>#{order.Id}</span>
                  </div>
                  <div 
                    className="order-state"
                    style={{
                      backgroundColor: stateStyles[order.State]?.bg,
                      color: stateStyles[order.State]?.color,
                      border: `1px solid ${stateStyles[order.State]?.border}`
                    }}
                  >
                    {order.State}
                  </div>
                </div>

                <div className="order-details">
                  <div className="detail-row">
                    <User size={16} />
                    <span className="detail-label">Usuario:</span>
                    <span className="detail-value">{order.Name_user}</span>
                  </div>
                  
                  {order.User_phone && (
                    <div className="detail-row">
                      <Phone size={16} />
                      <span className="detail-label">Teléfono:</span>
                      <span className="detail-value">{order.User_phone}</span>
                    </div>
                  )}
                  
                  <div className="detail-row">
                    <MapPin size={16} />
                    <span className="detail-label">Dirección:</span>
                    <span className="detail-value">{order.Address_user}</span>
                  </div>
                  
                  <div className="detail-row">
                    <Calendar size={16} />
                    <span className="detail-label">Fecha:</span>
                    <span className="detail-value">{formatDate(order.Created_at)}</span>
                  </div>
                  
                  <div className="detail-row">
                    <DollarSign size={16} />
                    <span className="detail-label">Total:</span>
                    <span className="detail-value total">{formatPrice(order.Total)}</span>
                  </div>
                </div>

                <div className="order-actions">
                  <div className="actions-row">
                    <button
                      onClick={() => openProductsModal(order.Id, order)}
                      className="view-products-btn"
                    >
                      <Eye size={16} />
                      Ver productos
                    </button>
                  </div>
                  
                  <div className="state-change-row">
                    <label className="select-label">Cambiar estado:</label>
                    <select
                      value={order.State}
                      onChange={(e) => handleStateChange(order.Id, e.target.value)}
                      className="state-select"
                    >
                      {validStates.map(state => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .order-management {
          padding: 2rem;
          min-height: 100vh;
          background: var(--fondo, #f8fafc);
          color: var(--texto2, #1f2937);
        }

        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 50vh;
          gap: 1rem;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #e5e7eb;
          border-top: 3px solid #f59e0b;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .notification {
          position: fixed;
          top: 2rem;
          right: 2rem;
          z-index: 1000;
          border-radius: 0.5rem;
          padding: 1rem 1.5rem;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          animation: slideIn 0.3s ease-out;
        }

        .notification.success {
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid #22c55e;
          color: #22c55e;
        }

        .notification.error {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid #ef4444;
          color: #ef4444;
        }

        .notification-content {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 2rem;
        }

        .modal-content {
          background: white;
          border-radius: 1rem;
          width: 100%;
          max-width: 800px;
          max-height: 90vh;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #e5e7eb;
          background: #f8fafc;
        }

        .modal-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #f59e0b;
        }

        .modal-title h2 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
        }

        .modal-title p {
          margin: 0;
          font-size: 0.9rem;
          color: #6b7280;
        }

        .close-button {
          padding: 0.5rem;
          border: none;
          background: none;
          cursor: pointer;
          border-radius: 0.5rem;
          color: #6b7280;
          transition: all 0.2s;
        }

        .close-button:hover {
          background: #f3f4f6;
          color: #374151;
        }

        .modal-body {
          padding: 1.5rem;
          max-height: 70vh;
          overflow-y: auto;
        }

        .loading-products, .error-products, .no-products {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          text-align: center;
          color: #6b7280;
        }

        .products-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .product-item {
          display: flex;
          gap: 1rem;
          padding: 1rem;
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          background: #f9fafb;
        }

        .product-image {
          position: relative;
          width: 80px;
          height: 80px;
          flex-shrink: 0;
        }

        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 0.5rem;
        }

        .placeholder-image {
          display: none;
          width: 100%;
          height: 100%;
          background: #e5e7eb;
          border-radius: 0.5rem;
          align-items: center;
          justify-content: center;
          color: #9ca3af;
        }

        .product-info {
          flex: 1;
        }

        .product-info h3 {
          margin: 0 0 0.5rem 0;
          font-size: 1.1rem;
          font-weight: 600;
          color: #1f2937;
        }

        .product-description {
          margin: 0 0 0.75rem 0;
          font-size: 0.9rem;
          color: #6b7280;
          line-height: 1.4;
        }

        .product-details {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .product-tag {
          padding: 0.25rem 0.5rem;
          background: #e0e7ff;
          color: #3730a3;
          border-radius: 0.25rem;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .product-pricing {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.5rem;
          min-width: 120px;
        }

        .quantity {
          font-size: 0.9rem;
          color: #6b7280;
          font-weight: 500;
        }

        .price {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.25rem;
        }

        .original-price {
          font-size: 0.8rem;
          color: #9ca3af;
          text-decoration: line-through;
        }

        .discount-price {
          font-size: 1rem;
          color: #059669;
          font-weight: 600;
        }

        .current-price {
          font-size: 1rem;
          color: #1f2937;
          font-weight: 600;
        }

        .discount-percent {
          background: #dc2626;
          color: white;
          padding: 0.125rem 0.375rem;
          border-radius: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .subtotal {
          font-size: 1rem;
          color: #f59e0b;
          font-weight: 700;
        }

        .order-summary {
          margin-top: 1.5rem;
          padding: 1rem;
          background: #f3f4f6;
          border-radius: 0.5rem;
          border: 1px solid #d1d5db;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
          color: #4b5563;
        }

        .summary-row.total {
          font-size: 1.1rem;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 0;
          padding-top: 0.5rem;
          border-top: 1px solid #d1d5db;
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 2rem;
        }

        .header-title {
          display: flex;
          align-items: center;
          gap: 1rem;
          color: #f59e0b;
        }

        .header-title h1 {
          margin: 0;
          font-size: 2.5rem;
          font-weight: bold;
          color: #1f2937;
        }

        .header-title p {
          margin: 0;
          color: #6b7280;
          font-size: 1.1rem;
        }

        .header-stats {
          display: flex;
          gap: 1.5rem;
        }

        .stat-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          padding: 1rem 1.5rem;
          text-align: center;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
          transition: transform 0.2s;
        }

        .stat-card:hover {
          transform: translateY(-2px);
        }

        .stat-number {
          display: block;
          font-size: 2rem;
          font-weight: bold;
          color: #f59e0b;
        }

        .stat-label {
          display: block;
          font-size: 0.9rem;
          color: #6b7280;
          margin-top: 0.25rem;
        }

        .controls-section {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 1rem;
          padding: 1.5rem;
          margin-bottom: 2rem;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
          display: flex;
          gap: 2rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .search-section {
          flex: 1;
          min-width: 300px;
        }

        .search-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-input-wrapper svg {
          position: absolute;
          left: 1rem;
          color: #6b7280;
          z-index: 1;
        }

        .search-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 3rem;
          border: 1px solid #d1d5db;
          border-radius: 9999px;
          background: #f9fafb;
          color: #1f2937;
          font-size: 1rem;
          outline: none;
          transition: all 0.2s;
        }

        .search-input:focus {
          border-color: #f59e0b;
          box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.2);
        }

        .filter-section {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .filter-group, .sort-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .filter-select, .sort-select {
          padding: 0.5rem 1rem;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          background: #f9fafb;
          color: #1f2937;
          outline: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .filter-select:focus, .sort-select:focus {
          border-color: #f59e0b;
        }

        .sort-direction {
          padding: 0.5rem;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          background: #f9fafb;
          color: #1f2937;
          cursor: pointer;
          transition: all 0.2s;
        }

        .sort-direction:hover {
          background: #f3f4f6;
        }

        .orders-container {
          min-height: 400px;
        }

        .no-orders {
          text-align: center;
          padding: 4rem 2rem;
          color: #6b7280;
        }

        .no-orders svg {
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .no-orders h3 {
          margin: 0 0 0.5rem 0;
          font-size: 1.5rem;
        }

        .orders-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 1.5rem;
        }

        .order-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 1rem;
          padding: 1.5rem;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
          transition: all 0.2s;
        }

        .order-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          border-color: #f59e0b;
        }

        .order-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #e5e7eb;
        }

        .order-id {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: bold;
          font-size: 1.1rem;
          color: #1f2937;
        }

        .order-state {
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.85rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .order-details {
          margin-bottom: 1.5rem;
        }

        .detail-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
          font-size: 0.95rem;
        }

        .detail-row svg {
          color: #f59e0b;
          flex-shrink: 0;
        }

        .detail-label {
          font-weight: 600;
          color: #1f2937;
          min-width: 80px;
        }

        .detail-value {
          color: #6b7280;
          flex: 1;
        }

        .detail-value.total {
          color: #f59e0b;
          font-weight: bold;
          font-size: 1.1rem;
        }

        .order-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .actions-row {
          display: flex;
          justify-content: flex-end;
        }

        .view-products-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 0.5rem;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.2s;
        }

        .view-products-btn:hover {
          background: #2563eb;
          transform: translateY(-1px);
        }

        .state-change-row {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .select-label {
          font-size: 0.9rem;
          font-weight: 600;
          color: #1f2937;
        }

        .state-select {
          padding: 0.75rem 1rem;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          background: #f9fafb;
          color: #1f2937;
          font-size: 0.95rem;
          outline: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .state-select:focus {
          border-color: #f59e0b;
          box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.2);
        }

        @media (max-width: 768px) {
          .order-management {
            padding: 1rem;
          }

          .header-content {
            flex-direction: column;
            align-items: flex-start;
          }

          .header-stats {
            width: 100%;
            justify-content: space-between;
          }

          .controls-section {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
          }

          .search-section {
            min-width: auto;
          }

          .filter-section {
            flex-wrap: wrap;
            gap: 0.5rem;
          }

          .orders-grid {
            grid-template-columns: 1fr;
          }

          .header-title h1 {
            font-size: 2rem;
          }

          .modal-overlay {
            padding: 1rem;
          }

          .product-item {
            flex-direction: column;
            text-align: center;
          }

          .product-image {
            align-self: center;
          }

          .product-pricing {
            align-items: center;
          }
        }

        @media (max-width: 480px) {
          .header-stats {
            flex-direction: column;
            gap: 1rem;
          }

          .stat-card {
            padding: 0.75rem 1rem;
          }

          .order-card {
            padding: 1rem;
          }

          .detail-row {
            flex-wrap: wrap;
            gap: 0.25rem;
          }

          .detail-label {
            min-width: auto;
            width: 100%;
          }

          .detail-value {
            margin-left: 1.5rem;
          }

          .actions-row {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
