const db = require('../config/db');

const ProductImageModel = {
  // Obtener imagen por ID
  getById: async (id) => {
    try {
      const [result] = await db.query(
        'SELECT * FROM Product_image WHERE Id = ?',
        [id]
      );
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener imagen: ${error.message}`);
    }
  },

  // Obtener imágenes asociadas a un producto mediante Product_Detail
  getByProductId: async (productId) => {
    try {
      const [result] = await db.query(
        `SELECT pi.*
         FROM Product_image pi
         JOIN Product_Detail pd ON pi.Id = pd.Product_image_id
         WHERE pd.Product_id = ?`,
        [productId]
      );
      return result;
    } catch (error) {
      throw new Error(`Error al obtener imágenes del producto: ${error.message}`);
    }
  },

  // Crear una nueva imagen
  create: async (imageData) => {
    const { Image_url, Is_primary = false, Alt_text } = imageData;
    try {
      const [result] = await db.query(
        `INSERT INTO Product_image (Image_url, Is_primary, Alt_text)
         VALUES (?, ?, ?)`,
        [Image_url, Is_primary, Alt_text]
      );
      return {
        id: result.insertId,
        Image_url,
        Is_primary,
        Alt_text
      };
    } catch (error) {
      throw new Error(`Error al crear imagen: ${error.message}`);
    }
  },

  // Establecer una imagen como principal
  setPrimary: async (id, productId) => {
    try {
      // Desactivar todas las imágenes de ese producto
      await db.query(
        `UPDATE Product_image pi
         JOIN Product_Detail pd ON pi.Id = pd.Product_image_id
         SET pi.Is_primary = false
         WHERE pd.Product_id = ?`,
        [productId]
      );

      // Activar la imagen deseada
      const [result] = await db.query(
        `UPDATE Product_image SET Is_primary = true WHERE Id = ?`,
        [id]
      );

      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al establecer imagen principal: ${error.message}`);
    }
  },

  // Eliminar una imagen por su ID
  delete: async (id) => {
    try {
      const [result] = await db.query(
        'DELETE FROM Product_image WHERE Id = ?',
        [id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar imagen: ${error.message}`);
    }
  }
};

module.exports = ProductImageModel;
