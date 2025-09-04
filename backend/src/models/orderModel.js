const db = require('../config/db');

const OrderModel = {
  // Obtener todas las órdenes
  getAll: async () => {
    try {
      const [result] = await db.query('SELECT * FROM Orders');
      return result;
    } catch (error) {
      throw new Error(`Error al obtener órdenes: ${error.message}`);
    }
  },

  // Obtener orden por ID
  getById: async (id) => {
    try {
      const [result] = await db.query('SELECT * FROM Orders WHERE Id = ?', [id]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener orden: ${error.message}`);
    }
  },

  // Obtener órdenes por ID de usuario
  getByUserId: async (userId) => {
    try {
      const [result] = await db.query('SELECT * FROM Orders WHERE User_id = ?', [userId]);
      return result;
    } catch (error) {
      throw new Error(`Error al obtener órdenes del usuario: ${error.message}`);
    }
  },

getAllWithUserInfo: async () => {
  try {
    const [result] = await db.query(`
      SELECT 
        o.*,
        u.Phone as User_phone
      FROM Orders o
      JOIN User u ON o.User_id = u.Id
      ORDER BY o.Created_at DESC
    `);
    return result;
  } catch (error) {
    throw new Error(`Error al obtener órdenes con info de usuario: ${error.message}`);
  }
},

getOrderProductDetails: async (orderId) => {
  try {
    const [result] = await db.query(`
      SELECT 
        od.Id as order_detail_id,
        od.Quantity,
        p.Name as product_name,
        p.Description as product_description,
        pd.Price,
        pd.Price_discount,
        pd.Discount,
        c.Name as category_name,
        s.Name as size_name,
        f.Name as flavor_name,
        pi.Image_url,
        pi.Alt_text,
        (od.Quantity * COALESCE(pd.Price_discount, pd.Price)) as subtotal
      FROM Order_detail od
      JOIN Product_Detail pd ON od.Product_Detail_id = pd.Id
      JOIN Product p ON pd.Product_id = p.Id
      LEFT JOIN Category c ON pd.Category_id = c.Id
      LEFT JOIN Sizes s ON pd.Sizes_id = s.Id
      LEFT JOIN Flavor f ON pd.Flavor_id = f.Id
      LEFT JOIN Product_image pi ON pd.Product_image_id = pi.Id
      WHERE od.Order_id = ?
      ORDER BY od.Id
    `, [orderId]);
    
    return result;
  } catch (error) {
    throw new Error(`Error al obtener productos de la orden: ${error.message}`);
  }
},


  // Crear nueva orden
  create: async (orderData) => {
    const {Id, Id_transaction, Cart_id, User_id, Name_user, Address_user, State = 'En proceso', Total } = orderData;
    try {
      const [result] = await db.query(
        `INSERT INTO Orders 
          (Id, Id_transaction, Cart_id, User_id, Name_user, Address_user, State, Total) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [Id, Id_transaction,Cart_id, User_id, Name_user, Address_user, State, Total]
      );

      // Obtener la orden recién creada
      const [newOrder] = await db.query('SELECT * FROM Orders WHERE Id = ?', [result.insertId]);
      return newOrder[0];
    } catch (error) {
      throw new Error(`Error al crear orden: ${error.message}`);
    }
  },

  createWithDetails: async (orderData, userId) => {
  const {
    Id,
    Id_transaction,
    Name_user,
    Address_user,
    State = 'En proceso',
    Total,
    Document_type,
    Document_number
  } = orderData;

  const connection = await db.getConnection(); // para transacción

  try {
    await connection.beginTransaction();

    // 1. Crear la orden
    await connection.query(
      `INSERT INTO Orders 
        (Id, Id_transaction, User_id, Name_user, Address_user, State, Total, Document_type, Document_number, Created_at, Updated_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [Id, Id_transaction, userId, Name_user, Address_user, State, Total, Document_type, Document_number]
    );

    // 2. Insertar en order_detail los productos desde el carrito
    await connection.query(
        `INSERT INTO order_detail (Order_id, Product_Detail_id, Quantity)
        SELECT ?, cd.Product_Detail_id, cd.Quantity
        FROM cart_detail cd
        JOIN cart c ON cd.Cart_id = c.Id
        WHERE c.User_id = ?`,
      [Id, userId]
    );

    // 3. Limpiar carrito
    await connection.query(
        `DELETE cd FROM cart_detail cd
        JOIN cart c ON cd.Cart_id = c.Id
        WHERE c.User_id = ?`,
      [userId]
    );

    await connection.query(`DELETE FROM cart WHERE User_id = ?`, [userId]);

    await connection.commit();
    connection.release();
    return { success: true, orderId: Id };
  } catch (error) {
    await connection.rollback();
    connection.release();
    throw new Error(`Error al crear orden con detalles: ${error.message}`);
  }
},


  // Actualizar estado de orden
  updateState: async (id, newState) => {
    try {
      const [result] = await db.query(
        'UPDATE Orders SET State = ? WHERE Id = ?',
        [newState, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al actualizar estado: ${error.message}`);
    }
  },

  // Actualizar estado del pago
  updatePaymentState: async (id, newState) => {
    try {
      const [result] = await db.query(
        'UPDATE Orders SET Payment_status = ? WHERE Id = ?',
        [newState, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al actualizar estado: ${error.message}`);
    }
  },

  // Eliminar orden (delete real)
  delete: async (id) => {
    try {
      const [result] = await db.query('DELETE FROM Orders WHERE Id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar orden: ${error.message}`);
    }
  },
  // Función para transferir los detalles del carrito a order_detail
  transferCartToOrder: async (cartId, orderId) => {
    try {
      // Paso 1: Obtener los productos y cantidades del carrito
      const [cartItems] = await db.query('SELECT Product_Detail_id, Quantity FROM Cart_detail WHERE Cart_id = ?', [cartId]);
      let numberOfItems = cartItems.length;
      // Paso 2: Insertar los datos en order_detail
      const insertQuery = 'INSERT INTO Order_detail (Order_id, Product_Detail_id, Quantity) VALUES (?, ?, ?)';

      console.log(numberOfItems);

      // Usamos un ciclo para insertar cada producto en order_detail
      for (let i = 0; i <numberOfItems; i++) {
        const item = cartItems[i];
        await db.query(insertQuery, [orderId, item.Product_Detail_id, item.Quantity]);
        console.log(`Producto insertado: Product_Detail_id = ${item.Product_Detail_id}, Quantity = ${item.Quantity}`);
      }
      return { message: 'Carrito transferido a orden correctamente' };
    } catch (error) {
      throw new Error(`Error al transferir el carrito a la orden: ${error.message}`);
    }
  },

  validateStockProductDetail: async (Product_Detail_id, Quantity) => {
    try {  
      // Consultamos el stock disponible para el producto con el ID proporcionado
      const result = await db.query(
        'SELECT Stock FROM Product_Detail WHERE Id = ?',
        [Product_Detail_id]
      );

      // Si no encontramos el producto o el stock no es suficiente
      if (result[0][0].Stock < Quantity) {
        return { success: false, message: 'No hay suficiente stock.' };
      }

      // Si hay suficiente stock, restamos la cantidad
      const newStock = result[0][0].Stock - Quantity;
      console.log("Stock:", result[0][0].Stock);
      // Actualizamos el stock en la base de datos
      await db.query(
        'UPDATE Product_Detail SET Stock = ? WHERE Id = ?',
        [newStock, Product_Detail_id]
      );
      
      return { success: true, message: 'Stock actualizado correctamente.' };
    } catch (error) {
      console.error('Error al validar y actualizar el stock:', error);
      return { success: false, message: 'Error al verificar y actualizar el stock.' };
    }
  },

  restoreStockProductDetail: async (Product_Detail_id, Quantity) => {
    try {  
      // Consultamos el stock disponible para el producto con el ID proporcionado
      const result = await db.query(
        'SELECT Stock FROM Product_Detail WHERE Id = ?',
        [Product_Detail_id]
      );
      //Si el pago no se confirma se devuelve el stock
      const newStock = result[0][0].Stock + Quantity;
      console.log('Quantity:', Quantity);
      console.log('NewStock:', newStock);
      // Actualizamos el stock en la base de datos
      await db.query(
        'UPDATE Product_Detail SET Stock = ? WHERE Id = ?',
        [newStock, Product_Detail_id]
      );
      return { success: true, message: 'Stock restaurado correctamente.' };
    } catch (error) {
      console.error('Error al restaurar el stock:', error);
      return { success: false, message: 'Error al restaurar el stock.' };
    }
  },

  getDetailByOrder: async (Order_id) => {
    try {
      const result = await db.query(
        'SELECT Product_Detail_id, Quantity FROM Order_detail WHERE Order_id = ?', [Order_id]
      );

      // Verificamos si hay resultados
      if (result[0].length > 0) {
        // Mapeamos los resultados para obtener un objeto con Product_Detail_id y Quantity
        const productDetails = result[0].map(row => ({
          Product_Detail_id: row.Product_Detail_id,
          Quantity: row.Quantity
        }));

        return {
          success: true,
          message: 'Detalles obtenidos correctamente',
          productDetails
        };
      } else {
        return {
          success: false,
          message: 'No se encontraron detalles para esta orden'
        };
      }

    } catch (error) {
      console.error('Error al obtener los detalles', error);
      return {
        success: false,
        message: 'Error al obtener los detalles'
      };
    }
  }
};

module.exports = OrderModel;
