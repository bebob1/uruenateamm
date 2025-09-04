const OrderModel = require('../models/orderModel');
const UserModel = require('../models/userModel');

const OrderController = {
  // Obtener todas las órdenes
getAllOrders: async (req, res) => {
  try {
    const orders = await OrderModel.getAllWithUserInfo();
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
},

// Obtener productos de una orden específica
getOrderProducts: async (req, res) => {
  try {
    const { id } = req.params;
    const products = await OrderModel.getOrderProductDetails(id);
    
    if (!products || products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No se encontraron productos para esta orden'
      });
    }

    // Calcular el total de la orden
    const total = products.reduce((sum, product) => sum + parseFloat(product.subtotal), 0);

    res.json({
      success: true,
      data: {
        products,
        total,
        totalItems: products.reduce((sum, product) => sum + product.Quantity, 0)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
},

  // Obtener orden por ID
  getOrderById: async (req, res) => {
    try {
      const { id } = req.params;
      const order = await OrderModel.getById(id);
      
      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Orden no encontrada'
        });
      }

      res.json({
        success: true,
        data: order // Solo devuelve los campos de la tabla Orders
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Obtener órdenes por usuario
  getOrdersByUser: async (req, res) => {
    try {
      const { userId } = req.params;
      const orders = await OrderModel.getByUserId(userId);
      
      res.json({
        success: true,
        data: orders
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

getOrdersByToken: async (req, res) => {
  try {
    const userId = req.userId;

    const orders = await OrderModel.getByUserId(userId);

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error("❌ Error al obtener órdenes por token:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
},

  // Crear nueva orden
  createOrder: async (req, res) => {
    try {
      const { userId, orderId, amount, address, cartId } = req.body;

      // Validar que ambos campos están presentes
      if (!userId) {
        return res.status(400).json({ error: 'userId es requeridos' });
      }
      if (!amount) {
        return res.status(400).json({ error: 'amount es requeridos' });
      }
      if (!orderId) {
        return res.status(400).json({ error: 'orderid es requeridos' });
      }
      if (!cartId) {
        return res.status(400).json({ error: 'cartId es requeridos' });
      }

      // Consultar el nombre y la dirección del usuario por el id
      const name = await UserModel.getNameById(userId);
      const name_user = name.Name;

        // Crear la nueva orden en la base de datos
        const newOrder = await OrderModel.create({
          Id: orderId,
          Id_transaction: null, // Si lo usas para pagos externos, puedes dejarlo como null o con otro valor
          Cart_id: cartId,
          User_id: userId,
          Name_user: name_user,
          Address_user: address,
          State: 'En proceso', // Puede ser un ENUM si lo necesitas
          Created_at: new Date(),
          Updated_at: new Date(),
          Total: amount // El total de la orden
        });

        // Respuesta exitosa con detalles de la orden
        res.json({
          success: true,
          message: 'Orden creada con éxito',
          orderId: newOrder.Id // Devuelves el ID de la orden
        });
    } catch (error) {
      // Capturar cualquier error en el proceso
      console.error('Error al crear la orden:', error);
      res.status(500).json({ success: false, message: 'Hubo un error al crear la orden. Intenta nuevamente.' });
    }
  },

  // Actualizar estado de orden
  updateOrderState: async (req, res) => {
    try {
      const { id } = req.params;
      const { state } = req.body;

      const validStates = ['En proceso', 'Despachado', 'En transito', 'Entregado'];
      if (!validStates.includes(state)) {
        return res.status(400).json({
          success: false,
          message: 'Estado inválido'
        });
      }

      const updated = await OrderModel.updateState(id, state);

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Orden no encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Estado de orden actualizado exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Eliminar orden
  deleteOrder: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await OrderModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Orden no encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Orden eliminada exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  transferCartToOrderController: async (req, res) => {
    const { cartId, orderId } = req.body;

    if (!cartId || !orderId) {
      return res.status(400).json({ error: 'Faltan parámetros: cartId y orderId' });
    }

    console.log(`Procesando la orden: ${orderId} con el carrito: ${cartId}`);

    try {
      const result = await OrderModel.transferCartToOrder(cartId, orderId);
      return res.status(200).json(result);
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Error al transferir los detalles del carrito' });
    }
  },

  validateStockProductDetail: async (req, res) => {
    const { Product_Detail_id, Quantity } = req.body;

    if (!Product_Detail_id || !Quantity) {
      return res.status(400).json({ error: 'Faltan parámetros: Product_Detail_id y Quantity'});
    }

    console.log(`Procesando el stock: ${Quantity} del detalle producto ${Product_Detail_id}`);

    try{
      const result = await OrderModel.validateStockProductDetail(Product_Detail_id, Quantity);
      return res.status(200).json(result);
    }catch(error){
      return res.status(500).json({ error: error.message || 'Error al actualizar el stock del detalle del producto'});
    }
  },
  
  restoreStockProductDetail: async (req, res) => {
    const { Product_Detail_id, Quantity } = req.body;

    if (!Product_Detail_id || !Quantity) {
      return res.status(400).json({ error: 'Faltan parámetros: Product_Detail_id y Quantity'});
    }

    console.log(`Procesando el restore stock: ${Quantity} del detalle del producto ${Product_Detail_id}`);

    try{
      const result = await OrderModel.restoreStockProductDetail(Product_Detail_id, Quantity);
      return res.status(200).json(result);
    }catch(error){
      return res.status(500).json({ error: error.message || 'Error al restaurar el stock del detalle del producto'});
    }
  },

  getDetailByOrder: async (req,res) => {
    const Order_id  = req.params.id;

    if (!Order_id){
      return res.status(400).json({ error: 'Faltan parámetros: Order_id'});
    }
    console.log(`Obteniendo el detalle de la orden: ${Order_id}`);

    try{
      const result = await OrderModel.getDetailByOrder(Order_id);
      return res.status(200).json(result);
    }catch(error){
      return res.status(500).json({ error: error.message || 'Error al obtener el detall del Order_id'})
    }
  }
};
module.exports = OrderController;