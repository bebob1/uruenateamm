const db = require('../config/db');

const CartDetailModel = {
  async addItem({ cartId, productDetailId, quantity, unitPrice }) {
  // 1. Traer el detalle original
  const [rows] = await db.query(
    `SELECT Id, Product_id, Category_id 
     FROM Product_Detail 
     WHERE Id = ?`,
    [productDetailId]
  );

  if (rows.length === 0) {
    throw new Error(`No existe Product_Detail con id ${productDetailId}`);
  }

  let validProductDetailId = rows[0].Id;

  // 2. Si no tiene categoría → buscar otro con mismo Product_id pero Category_id válido
  if (rows[0].Category_id === null) {
    const [altRows] = await db.query(
      `SELECT Id 
       FROM Product_Detail 
       WHERE Product_id = ? AND Category_id IS NOT NULL 
       LIMIT 1`,
      [rows[0].Product_id]
    );

    if (altRows.length === 0) {
      throw new Error(
        `No existe un Product_Detail con categoría para el Product_id ${rows[0].Product_id}`
      );
    }

    validProductDetailId = altRows[0].Id;
  }

  // 3. Insertar en el carrito usando el Product_Detail válido
  const [result] = await db.query(
    `INSERT INTO Cart_detail (Cart_id, Product_Detail_id, Quantity, Unite_price)
     VALUES (?, ?, ?, ?)`,
    [cartId, validProductDetailId, quantity, unitPrice]
  );

  // 4. Retornar el objeto creado
  return {
    id: result.insertId,
    cartId,
    productDetailId: validProductDetailId,
    quantity,
    unitPrice,
  };
},

  async getItemsByCart(cartId) {
    const [rows] = await db.query(
      `SELECT Product_Detail_id, Quantity FROM Cart_detail WHERE Cart_id = ?`,
      [cartId]
    );
    return rows;
  },

  async removeItem(itemId) {
    await db.query(`DELETE FROM Cart_detail WHERE Id = ?`, [itemId]);
  },

  async clearCart(cartId) {
    await db.query(`DELETE FROM Cart_detail WHERE Cart_id = ?`, [cartId]);
  },

  async getByCartId(cartId) {
    try {
      const [result] = await db.query(`
        SELECT cd.*, 
               pd.Product_id, pd.Price, pd.Price_discount, 
               p.Name AS ProductName, 
               pi.Image_url,
               s.Name AS SizeName,
               f.Name AS FlavorName
        FROM Cart_detail cd
        JOIN Product_Detail pd ON pd.Id = cd.Product_detail_id
        JOIN Product p ON p.Id = pd.Product_id
        LEFT JOIN Product_image pi ON pi.Id = pd.Product_image_id
        LEFT JOIN Sizes s ON s.Id = pd.Sizes_id
        LEFT JOIN Flavor f ON f.Id = pd.Flavor_id
        WHERE cd.Cart_id = ?
      `, [cartId]);
      return result;
    } catch (error) {
      throw new Error(`Error al obtener detalles del carrito: ${error.message}`);
    }
  },

  async getItem(cartId, productDetailId) {
    const [rows] = await db.query(
      `SELECT * FROM Cart_detail WHERE Cart_id = ? AND Product_Detail_id = ?`,
      [cartId, productDetailId]
    );
    return rows[0];
  },

  async updateQuantity(itemId, newQuantity) {
    await db.query(
      `UPDATE Cart_detail SET Quantity = ? WHERE Id = ?`,
      [newQuantity, itemId]
    );
  },

  updateQuantity: async (itemId, quantity) => {
  const [result] = await db.query(
    `UPDATE Cart_detail SET Quantity = ? WHERE Id = ?`,
    [quantity, itemId]
  );
  return result;
}

};

module.exports = CartDetailModel;

