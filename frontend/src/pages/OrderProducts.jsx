import React, { useEffect, useState } from 'react';
import { Package, Clock, Truck, CheckCircle, Calendar, User, MapPin, DollarSign } from 'lucide-react';
import { API_URL } from '../config/config';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ordersToProcess, setOrdersToProcess] = useState([]);

    useEffect(() => {
    const intervalId = setInterval(() => {
      window.location.reload();
    }, 120000); // 120,000 ms = 2 minutos

    // Limpieza del intervalo al desmontar componente
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("No hay sesión activa.");
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_URL}/api/orders/profile/me`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const json = await res.json();

        if (res.ok && json.success && Array.isArray(json.data)) {
          setOrders(json.data);
        } else {
          throw new Error(json.message || "Error al obtener las órdenes.");
        }
      } catch (err) {
        console.error("Error al obtener órdenes:", err);
        setError("Error al cargar las órdenes.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Usamos useEffect separado para procesar las órdenes cuando orders cambian
  useEffect(() => {
    if (orders.length > 0) {
      const pendingOrders = orders.filter(order => {
        const orderDate = new Date(order.Created_at);
        const diffInMinutes = (new Date() - orderDate) / (1000 * 60); // diferencia en minutos
        return diffInMinutes > 15 && order.Payment_status === 'Sin estado de pago';
      });

      setOrdersToProcess(pendingOrders);  // Guardamos las órdenes pendientes de procesar
      //console.log('Ordenes a procesar:', pendingOrders);
    }
  }, [orders]);  // Este efecto depende de la lista de órdenes

  // Uso de un for...of en lugar de forEach
  useEffect(() => {
    if (ordersToProcess.length > 0) {
      const processOrders = async () => {
        for (const order of ordersToProcess) {
          //console.log(`Procesando orden: ${order.Id}`);
          await processOrderDetails(order.Id);
        }
      };

      processOrders();
    }
  }, [ordersToProcess]);

  // Filtrar órdenes: más de 5 minutos desde creación y sin estado de pago
  const filterOrders = (orders) => {
    const now = new Date();
    return orders.filter(order => {
      const orderDate = new Date(order.Created_at);
      const diffInMinutes = (now - orderDate) / (1000 * 60); // diferencia en minutos
      return !(diffInMinutes > 5 && order.Payment_status === 'Sin estado de pago' || order.Payment_status === 'SALE_REJECTED');
    });
  };

  // Función para procesar los detalles de la orden
  const processOrderDetails = async (orderId) => {
    try {
      // Obtener detalles de la orden
      const res = await fetch(`${API_URL}/api/orders/orderId/detail/${orderId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        }
      });

      const json = await res.json();

      // Verificar si los detalles son correctos
      if (res.ok && json.success && Array.isArray(json.productDetails)) {
        await restoreStockDetails(json.productDetails);
        await updatePaymentStatus(orderId);
        //console.log('Detalles obtenidos correctamente');
      } else {
        throw new Error(json.message || "Error al obtener detalles de la orden.");
      }
    } catch (err) {
      // Aquí se maneja el error correctamente
      console.error(`Error al obtener detalles para la orden ${orderId}:`, err.message || err);
    }
};


  // Función para restaurar el stock
  
// Función para restaurar el stock
const restoreStockDetails = async (details) => {
  try {
    if (!Array.isArray(details) || details.length === 0) {
      console.error("No hay detalles válidos para restaurar el stock.");
      return;
    }

    for (const detail of details) {
     // console.log(`🔄 Restaurando: Product_Detail_id = ${detail.Product_Detail_id}, Quantity = ${detail.Quantity}`);

      const res = await fetch(`${API_URL}/api/orders/restoreStockDetail`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Product_Detail_id: detail.Product_Detail_id,
          Quantity: detail.Quantity,
        }),
      });

      const json = await res.json();
      //console.log("📥 Respuesta:", json);

      if (!res.ok || !json.success) {
        throw new Error(json.message || "Error al restaurar el stock.");
      }
    }

    //("✅ Stock restaurado exitosamente.");
  } catch (err) {
    console.error("❌ Error al restaurar el stock:", err.message || err);
  }
};

const updatePaymentStatus = async (orderId) => {
  try {
    const res = await fetch(`${API_URL}/api/orders/updateP`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        orderId,
        type: "SALE_REJECTED",
      }),
    });

    const json = await res.json();

    if (!res.ok || !json.success) {
      throw new Error(json.message || "Error al actualizar el estado del pago.");
    }

    //console.log(`✅ Estado del pago actualizado para orden ${orderId} a SALE_REJECTED`);
  } catch (err) {
    console.error(`❌ Error al actualizar estado del pago de orden ${orderId}:`, err.message || err);
  }
};

  // Verifica si el contenido está cargando

  const getStatusIcon = (state) => {
    switch (state) {
      case 'En proceso':
        return <Clock className="w-5 h-5" />;
      case 'Despachado':
        return <Package className="w-5 h-5" />;
      case 'En transito':
        return <Truck className="w-5 h-5" />;
      case 'Entregado':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const getStatusClassName = (state) => {
    switch (state) {
      case 'En proceso':
        return 'status-badge status-en-proceso';
      case 'Despachado':
        return 'status-badge status-despachado';
      case 'En transito':
        return 'status-badge status-en-transito';
      case 'Entregado':
        return 'status-badge status-entregado';
      default:
        return 'status-badge status-default';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const getProgressPercentage = (state) => {
    switch (state) {
      case 'En proceso':
        return '25%';
      case 'Despachado':
        return '50%';
      case 'En transito':
        return '75%';
      case 'Entregado':
        return '100%';
      default:
        return '0%';
    }
  };

  if (loading) {
    return (
      <div className="orders-container">
        <div className="orders-content">
          <div className="loading-container">
            <div className="loading-content">
              <div className="loading-spinner"></div>
              <span className="loading-text">Cargando órdenes...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-container">
        <div className="orders-content">
          <div className="error-container">
            <div className="error-content">
              <div className="error-title">Error</div>
              <p className="error-message">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredOrders = filterOrders(orders); // Filtrar órdenes

  return (
    <div className="orders-container">
      <div className="orders-content">
        {/* Header */}
        <div className="orders-header">
          <h1 className="orders-title">
            MIS <span className="orders-title-accent">ÓRDENES</span>
          </h1>
          <p className="orders-subtitle">
            Rastrea el estado de tus pedidos y mantente informado sobre el progreso de tus compras.
          </p>
        </div>

        {/* Orders Grid */}
        {filteredOrders.length === 0 ? (
          <div className="empty-state">
            <Package className="empty-icon" />
            <h3 className="empty-title">No tienes órdenes aún</h3>
            <p className="empty-message">¡Explora nuestros productos y realiza tu primera compra!</p>
          </div>
        ) : (
          <div className="orders-grid">
            {filteredOrders.map((order) => (
              <div key={order.Id} className="order-card">
                {/* Order Header */}
                <div className="order-header">
                  <div className="order-info">
                    <div className="order-icon">
                      {getStatusIcon(order.State)}
                    </div>
                    <div>
                      <h3 className="order-id">#{order.Id}</h3>
                      <p className="order-label">Orden</p>
                    </div>
                  </div>
                  <div className={getStatusClassName(order.State)}>
                    {order.State}
                  </div>
                </div>

                {/* Order Details */}
                <div className="order-details">
                  {/* User Info */}
                  <div className="detail-item">
                    <User className="detail-icon" />
                    <div className="detail-content">
                      <p className="detail-title">{order.Name_user}</p>
                      <p className="detail-subtitle">Cliente</p>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="detail-item">
                    <MapPin className="detail-icon" />
                    <div className="detail-content">
                      <p className="detail-address">{order.Address_user}</p>
                      <p className="detail-subtitle">Dirección de entrega</p>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="detail-item">
                    <DollarSign className="detail-icon" />
                    <div className="detail-content">
                      <p className="detail-total">{formatCurrency(order.Total)}</p>
                      <p className="detail-subtitle">Total</p>
                    </div>
                  </div>

                  {/* Date */}
                  <div className="detail-item">
                    <Calendar className="detail-icon" />
                    <div className="detail-content">
                      <p className="detail-date">{formatDate(order.Created_at)}</p>
                      <p className="detail-subtitle">Fecha de pedido</p>
                    </div>
                  </div>

                  {/* Pago */}
                  <div className="detail-item">
                    <Calendar className="detail-icon" />
                    <div className="detail-content">
                      <p className="detail-date">{order.Payment_status}</p>
                      <p className="detail-subtitle">Estado del pago</p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="progress-container">
                  <div className="progress-header">
                    <span>Progreso</span>
                    <span>{getProgressPercentage(order.State)}</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: getProgressPercentage(order.State) }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;