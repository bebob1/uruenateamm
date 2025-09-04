const db = require('../config/db');

const ProductDetailModel = {
  // Obtener todos los detalles con información de imagen
  getAll: async () => {
    try {
      const [result] = await db.query(`
        SELECT pd.*, pi.Image_url, pi.Alt_text, pi.Is_primary
        FROM Product_Detail pd
        LEFT JOIN Product_image pi ON pd.Product_image_id = pi.Id
      `);
      return result;
    } catch (error) {
      throw new Error(`Error al obtener detalles de productos: ${error.message}`);
    }
  },

  // Obtener por ID del detalle con información de imagen
  getById: async (id) => {
    try {
      const [result] = await db.query(`
        SELECT pd.*, pi.Image_url, pi.Alt_text, pi.Is_primary
        FROM Product_Detail pd
        LEFT JOIN Product_image pi ON pd.Product_image_id = pi.Id
        WHERE pd.Id = ?
      `, [id]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener detalle: ${error.message}`);
    }
  },

  // Obtener todos los detalles de un producto con información de imagen
  getByProductId: async (productId) => {
    try {
      const [result] = await db.query(`
        SELECT pd.*, pi.Image_url, pi.Alt_text, pi.Is_primary
        FROM Product_Detail pd
        LEFT JOIN Product_image pi ON pd.Product_image_id = pi.Id
        WHERE pd.Product_id = ?
        ORDER BY pd.Id
      `, [productId]);
      return result;
    } catch (error) {
      throw new Error(`Error al obtener detalles por producto: ${error.message}`);
    }
  },

  // Crear nuevo detalle
  create: async (detailData) => {
    const {
      Product_id,
      Category_id,
      SizeS_id,
      Flavor_id,
      Price,
      Discount = 0,
      Price_discount,
      Stock,
      Product_image_id
    } = detailData;

    try {
      const [result] = await db.query(
        `INSERT INTO Product_Detail 
         (Product_id, Category_id, SizeS_id, Flavor_id, Price, Discount, Price_discount, Stock, Product_image_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          Product_id, 
          Category_id, 
          SizeS_id || null, 
          Flavor_id || null, 
          Price, 
          Discount, 
          Price_discount, 
          Stock, 
          Product_image_id || null // Permitir NULL explícitamente
        ]
      );

      return { id: result.insertId, ...detailData };
    } catch (error) {
      throw new Error(`Error al crear detalle de producto: ${error.message}`);
    }
  },

  // Actualizar detalle por ID
  update: async (id, newData) => {
    const { 
      Category_id, 
      SizeS_id, 
      Flavor_id, 
      Price, 
      Discount, 
      Price_discount, 
      Stock, 
      Product_image_id 
    } = newData;

    try {
      const [result] = await db.query(
        `UPDATE Product_Detail
         SET Category_id = ?, SizeS_id = ?, Flavor_id = ?, Price = ?, 
             Discount = ?, Price_discount = ?, Stock = ?, Product_image_id = ?
         WHERE Id = ?`,
        [
          Category_id, 
          SizeS_id || null, 
          Flavor_id || null, 
          Price, 
          Discount, 
          Price_discount, 
          Stock, 
          Product_image_id || null, // Permitir NULL explícitamente
          id
        ]
      );

      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al actualizar detalle: ${error.message}`);
    }
  },

  // Actualizar por Product_id
  updateByProductId: async (productId, newData) => {
    const { Category_id, SizeS_id, Flavor_id, Price, Discount, Price_discount, Stock, Product_image_id } = newData;

    try {
      const [result] = await db.query(
        `UPDATE Product_Detail
         SET Category_id = ?, SizeS_id = ?, Flavor_id = ?, Price = ?, 
             Discount = ?, Price_discount = ?, Stock = ?, Product_image_id = ?
         WHERE Product_id = ?`,
        [
          Category_id, 
          SizeS_id || null, 
          Flavor_id || null, 
          Price, 
          Discount, 
          Price_discount, 
          Stock, 
          Product_image_id || null,
          productId
        ]
      );

      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al actualizar detalle por producto: ${error.message}`);
    }
  },

  // Eliminar todos los detalles de un producto
  deleteByProductId: async (productId) => {
    try {
      const [result] = await db.query(
        'DELETE FROM Product_Detail WHERE Product_id = ?',
        [productId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar detalle por producto: ${error.message}`);
    }
  },

  // Eliminar por ID del detalle
  delete: async (id) => {
    try {
      const [result] = await db.query(
        'DELETE FROM Product_Detail WHERE Id = ?',
        [id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar detalle: ${error.message}`);
    }
  },

  // Obtener el detalle por combinación única con información completa
  // Función getDetailByComposite corregida - búsqueda EXACTA
getDetailByComposite: async (productId, sizeId, flavorId) => {
  try {
    console.log('getDetailByComposite llamada con:', { productId, sizeId, flavorId });

    // Validar que al menos tengamos un productId
    if (!productId) {
      throw new Error('Product_id es requerido');
    }

    // Convertir a números o mantener como null
    const numProductId = parseInt(productId);
    const numSizeId = sizeId && sizeId !== '' && sizeId !== 'null' && sizeId !== null ? parseInt(sizeId) : null;
    const numFlavorId = flavorId && flavorId !== '' && flavorId !== 'null' && flavorId !== null ? parseInt(flavorId) : null;

    console.log('Parámetros normalizados:', { 
      numProductId, 
      numSizeId, 
      numFlavorId 
    });

    // Construcción de la consulta EXACTA
    let query = `
      SELECT pd.*, 
       s.Name AS SizeName, 
       f.Name AS FlavorName,
       c.Name AS CategoryName,
       pi.Image_url, pi.Alt_text, pi.Is_primary
FROM Product_Detail pd
LEFT JOIN Sizes s ON s.Id = pd.Sizes_id
LEFT JOIN Flavor f ON f.Id = pd.Flavor_id
LEFT JOIN Category c ON c.Id = pd.Category_id
LEFT JOIN Product_image pi ON pd.Product_image_id = pi.Id
WHERE pd.Product_id = ?
  AND pd.Category_id IS NOT NULL

    `;

    let queryParams = [numProductId];

    // Condiciones exactas para SizeS_id
    if (numSizeId !== null) {
      query += ' AND pd.SizeS_id = ?';
      queryParams.push(numSizeId);
    } else {
      query += ' AND pd.SizeS_id IS NULL';
    }

    // Condiciones exactas para Flavor_id
    if (numFlavorId !== null) {
      query += ' AND pd.Flavor_id = ?';
      queryParams.push(numFlavorId);
    } else {
      query += ' AND pd.Flavor_id IS NULL';
    }

    query += ' LIMIT 1';

    console.log('Query ejecutada:', query);
    console.log('Parámetros:', queryParams);

    const [result] = await db.query(query, queryParams);

    if (result && result.length > 0) {
      console.log('Detalle encontrado (coincidencia exacta):', result[0]);
      return result[0];
    }

    console.log('No se encontró detalle con la combinación exacta');
    return null;

  } catch (error) {
    console.error('Error en getDetailByComposite:', error);
    throw new Error(`Error al obtener detalle por combinación: ${error.message}`);
  }
}
};

module.exports = ProductDetailModel;
