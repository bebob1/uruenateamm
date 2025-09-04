const db = require('../config/db');

const ProductModel = {
  // 🔥 Obtener todos los productos con categoría e imagen principal
  getAll: async () => {
    try {
      const [result] = await db.query(`
        SELECT 
    p.Id AS ProductId,
    p.Name AS ProductName,
    p.Slug,
    p.Description,
    -- Reemplazamos p.Stock por la suma de stocks de los detalles
    SUM(pd.Stock) AS Stock,
    p.labels,
    p.Is_active,
    MIN(pd.Category_id) AS Category_id,
    MIN(c.Name) AS CategoryName,

    -- Imagen primaria
    (
      SELECT pi.Image_url
      FROM Product_Detail pd2
      INNER JOIN Product_image pi ON pi.Id = pd2.Product_image_id
      WHERE pd2.Product_id = p.Id
        AND pi.Is_primary = 1
      LIMIT 1
    ) AS MainImageUrl,

    -- Precio mínimo con descuento
    (
      SELECT MIN(pd2.Price_discount)
      FROM Product_Detail pd2
      WHERE pd2.Product_id = p.Id 
        AND pd2.Price_discount IS NOT NULL
        AND pd2.Category_id IS NOT NULL  -- Solo detalles completos, no los de solo imagen
    ) AS MinPriceDiscount

FROM Product p
INNER JOIN Product_Detail pd ON pd.Product_id = p.Id
INNER JOIN Category c ON c.Id = pd.Category_id
WHERE p.Is_active = 1
  -- Filtrar solo detalles completos (no los que solo tienen imagen)
  AND pd.Category_id IS NOT NULL
GROUP BY p.Id, p.Name, p.Slug, p.Description, p.labels, p.Is_active
      `);

      return result;
    } catch (error) {
      throw new Error(`Error al obtener productos: ${error.message}`);
    }
  },

  // 🔥 Obtener productos por categoría
  // 🔥 FIX 4: También corregir getByCategory para consistencia
  getByCategory: async (categoryId) => {
    try {
      const [result] = await db.query(`
        SELECT 
          p.Id AS ProductId,
          p.Name AS ProductName,
          p.Slug,
          p.Description,
          p.Stock,
          p.labels,
          p.Is_active,
          MIN(pd.Category_id) AS Category_id,
          MIN(c.Name) AS CategoryName,
          
          -- 🔥 CAMBIAR: Obtener específicamente imagen principal
          (
            SELECT pi.Image_url
            FROM Product_Detail pd2
            INNER JOIN Product_image pi ON pi.Id = pd2.Product_image_id
            WHERE pd2.Product_id = p.Id
              AND pi.Is_primary = 1
            LIMIT 1
          ) AS Image_url
          
        FROM Product p
        INNER JOIN Product_Detail pd ON pd.Product_id = p.Id
        INNER JOIN Category c ON c.Id = pd.Category_id
        WHERE p.Is_active = 1 AND pd.Category_id = ?
        GROUP BY p.Id
      `, [categoryId]);

      return result;
    } catch (error) {
      throw new Error(`Error al obtener productos por categoría: ${error.message}`);
    }
  },

  // 🔥 Obtener un producto por su ID con detalles completos
  getById: async (id) => {
    try {
      // 1. Obtener info básica del producto CON imagen principal
      const [productResult] = await db.query(`
        SELECT 
          p.Id AS ProductId,
          p.Name AS ProductName,
          p.Slug,
          p.Description,
          p.Stock,
          p.Is_active,
          MIN(pd.Category_id) AS Category_id,
          MIN(c.Name) AS CategoryName,
          
          -- 🔥 CORREGIR: Obtener específicamente la imagen principal
          (
            SELECT pi.Image_url
            FROM Product_Detail pd_img
            INNER JOIN Product_image pi ON pi.Id = pd_img.Product_image_id
            WHERE pd_img.Product_id = p.Id
              AND pi.Is_primary = 1
            LIMIT 1
          ) AS Image_url,
          
          (
            SELECT MIN(pd2.Price_discount)
            FROM Product_Detail pd2
            WHERE pd2.Product_id = p.Id AND pd2.Price_discount IS NOT NULL
          ) AS MinPriceDiscount
          
        FROM Product p
        INNER JOIN Product_Detail pd ON pd.Product_id = p.Id
        INNER JOIN Category c ON c.Id = pd.Category_id
        WHERE p.Id = ?
        GROUP BY p.Id
        LIMIT 1
      `, [id]);

      const product = productResult[0];
      if (!product) return null;

      // 2. Obtener todos los detalles de ese producto
      const [details] = await db.query(`
        SELECT 
          pd.Id AS DetailId,
          pd.SizeS_id,
          pd.Flavor_id,
          pd.Price,
          pd.Price_discount,
          pd.Discount,
          pd.Stock AS DetailStock,
          pi.Image_url,
          s.Name AS SizeName,
          f.Name AS FlavorName
        FROM Product_Detail pd
        LEFT JOIN Product_image pi ON pi.Id = pd.Product_image_id
        LEFT JOIN Sizes s ON s.Id = pd.SizeS_id
        LEFT JOIN Flavor f ON f.Id = pd.Flavor_id
        WHERE pd.Product_id = ?
      `, [id]);

      return {
        ...product,
        Details: details
      };

    } catch (error) {
      throw new Error(`Error al obtener producto por ID: ${error.message}`);
    }
  },

// Nuevo controlador para gestión de productos (incluye activos e inactivos)
getAllForManagement: async () => {
  try {
    const [result] = await db.query(`
      SELECT
    p.Id                   AS ProductId,
    p.Name                 AS ProductName,
    p.Slug,
    p.Description,
    p.Stock,
    p.labels,
    p.state,
    p.Is_active,
    MIN(pd.Category_id)    AS Category_id,
    MIN(c.Name)            AS CategoryName,

    -- Imagen principal
    (
      SELECT pi.Image_url
      FROM Product_Detail pd2
      INNER JOIN Product_image pi ON pi.Id = pd2.Product_image_id
      WHERE pd2.Product_id = p.Id
        AND pi.Is_primary = 1
      LIMIT 1
    ) AS MainImageUrl,

    -- Imagen de características
    (
      SELECT pi.Image_url
      FROM Product_Detail pd3
      INNER JOIN Product_image pi ON pi.Id = pd3.Product_image_id
      WHERE pd3.Product_id = p.Id
        AND pi.Is_primary = 0
      LIMIT 1
    ) AS InfoImageUrl,

    (
      SELECT MIN(pd2.Price_discount)
      FROM Product_Detail pd2
      WHERE pd2.Product_id = p.Id
        AND pd2.Price_discount IS NOT NULL
    ) AS MinPriceDiscount,

    JSON_ARRAYAGG(
      JSON_OBJECT(
        'Id',               pd.Id,
        'Category_id',      pd.Category_id,
        'SizeS_id',         pd.SizeS_id,
        'Flavor_id',        pd.Flavor_id,
        'Product_image_id', pd.Product_image_id,
        'Price',            pd.Price,
        'Price_discount',   pd.Price_discount,
        'Discount',         pd.Discount,
        'Stock',            pd.Stock
      )
    ) AS Details

FROM Product p
LEFT JOIN Product_Detail pd
    ON pd.Product_id = p.Id
    AND pd.Price IS NOT NULL
    AND pd.SizeS_id IS NOT NULL
    AND pd.Flavor_id IS NOT NULL
    AND pd.Category_id IS NOT NULL
    AND pd.Price_discount IS NOT NULL
    AND pd.Discount IS NOT NULL
    AND pd.Stock IS NOT NULL
LEFT JOIN Category c       ON c.Id = pd.Category_id
LEFT JOIN Product_image pi ON pi.Id = pd.Product_image_id

GROUP BY
    p.Id, p.Name, p.Slug,
    p.Description, p.Stock,
    p.labels, p.Is_active
ORDER BY p.Id DESC;

    `);

    return result;
  } catch (error) {
    throw new Error(`Error al obtener productos para gestión: ${error.message}`);
  }
},



  // 🔥 Crear un nuevo producto
  create: async (productData) => {
    const { Name, Slug, Description, Stock, Is_active, labels = '', state } = productData;

    try {
      const [result] = await db.query(
        `INSERT INTO Product (Name, Slug, Description, Is_active, labels, state, Created_at, Updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [Name, Slug, Description, Is_active, labels, state]
      );

      return { 
        id: result.insertId, 
        ProductId: result.insertId,
        ProductName: Name,
        Slug,
        Description,
        Is_active,
        labels,
        CategoryName: 'Sin categoría',
        Image_url: '',
        MinPriceDiscount: '0.00'
      };
    } catch (error) {
      throw new Error(`Error al crear producto: ${error.message}`);
    }
  },

  createWithImages: async (productData, mainImageFile, infoImageFile) => {
  const conn = await db.getConnection();
  await conn.beginTransaction();

  try {
    // 1️⃣ Crear producto
    const [productResult] = await conn.query(
      `INSERT INTO Product (Name, Slug, Description, Is_active, labels, state, Created_at, Updated_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        productData.Name,
        productData.Slug,
        productData.Description,
        productData.Is_active,
        productData.labels,
        productData.state || 'Disponible'
      ]
    );
    const productId = productResult.insertId;

    // 2️⃣ Función para guardar imagen + detalle vacío
    const saveImageAndDetail = async (file, isPrimary, alt) => {
      if (file) {
        const imageUrl = `/uploads/products/${file.filename}`;
        const [imgResult] = await conn.query(
          `INSERT INTO Product_image (Image_url, Is_primary, Alt_text) VALUES (?, ?, ?)`,
          [imageUrl, isPrimary, alt]
        );
        const imageId = imgResult.insertId;

        await conn.query(
          `INSERT INTO Product_Detail (Product_id, Product_image_id) VALUES (?, ?)`,
          [productId, imageId]
        );
      }
    };

    await saveImageAndDetail(mainImageFile, 1, 'Imagen principal');
    await saveImageAndDetail(infoImageFile, 0, 'Imagen de características');

    await conn.commit();

    return { id: productId };
  } catch (error) {
    await conn.rollback();
    throw new Error(`Error al crear producto con imágenes: ${error.message}`);
  } finally {
    conn.release();
  }
},

updateWithImages: async (id, productData, mainImageFile, infoImageFile) => {
    const conn = await db.getConnection();
    await conn.beginTransaction();

    try {
      // 1️⃣ Actualizar producto
      const [updateResult] = await conn.query(
        `UPDATE Product
         SET Name = ?, Slug = ?, Description = ?, Is_active = ?, labels = ?, state = ?, Updated_at = NOW()
         WHERE Id = ?`,
        [
          productData.Name,
          productData.Slug,
          productData.Description,
          productData.Is_active,
          productData.labels,
          productData.state || 'Disponible',
          id
        ]
      );

      if (updateResult.affectedRows === 0) {
        throw new Error(`Producto con ID ${id} no encontrado`);
      }

      // 2️⃣ Si hay nueva imagen principal, eliminar las anteriores
      if (mainImageFile) {
        // Eliminar Product_Detail que tienen imágenes principales
        await conn.query(`
          DELETE cd FROM cart_detail cd
          INNER JOIN Product_Detail pd ON pd.Id = cd.Product_Detail_id
          WHERE pd.Product_id = ? AND pd.Product_image_id IN (
            SELECT Id FROM Product_image WHERE Is_primary = 1
          )
        `, [id]);

        await conn.query(`
          DELETE od FROM order_detail od
          INNER JOIN Product_Detail pd ON pd.Id = od.Product_Detail_id
          WHERE pd.Product_id = ? AND pd.Product_image_id IN (
            SELECT Id FROM Product_image WHERE Is_primary = 1
          )
        `, [id]);
  
        // Luego proceder con la eliminación original
        await conn.query(`
          DELETE pd FROM Product_Detail pd
          INNER JOIN Product_image pi ON pi.Id = pd.Product_image_id
          WHERE pd.Product_id = ? AND pi.Is_primary = 1
        `, [id]);
        
        // Eliminar las imágenes principales de la tabla Product_image
        await conn.query(`
          DELETE FROM Product_image 
          WHERE Is_primary = 1 
          AND Id NOT IN (SELECT DISTINCT Product_image_id FROM Product_Detail WHERE Product_image_id IS NOT NULL)
        `);
      }

      // 3️⃣ Si hay nueva imagen de info, eliminar las anteriores
      if (infoImageFile) {
        // Eliminar Product_Detail que tienen imágenes de info

        await conn.query(`
          DELETE cd FROM cart_detail cd
          INNER JOIN Product_Detail pd ON pd.Id = cd.Product_Detail_id
          WHERE pd.Product_id = ? AND pd.Product_image_id IN (
            SELECT Id FROM Product_image WHERE Is_primary = 0
          )
        `, [id]);

        await conn.query(`
          DELETE od FROM order_detail od
          INNER JOIN Product_Detail pd ON pd.Id = od.Product_Detail_id
          WHERE pd.Product_id = ? AND pd.Product_image_id IN (
            SELECT Id FROM Product_image WHERE Is_primary = 0
          )
        `, [id]);
        
        await conn.query(`
          DELETE pd FROM Product_Detail pd
          INNER JOIN Product_image pi ON pi.Id = pd.Product_image_id
          WHERE pd.Product_id = ? AND pi.Is_primary = 0
        `, [id]);
        
        // Eliminar las imágenes de info huérfanas
        await conn.query(`
          DELETE FROM Product_image 
          WHERE Is_primary = 0 
          AND Id NOT IN (SELECT DISTINCT Product_image_id FROM Product_Detail WHERE Product_image_id IS NOT NULL)
        `);
      }

      // 4️⃣ Función para guardar imagen + detalle vacío
      const saveImageAndDetail = async (file, isPrimary, alt) => {
        if (file) {
          const imageUrl = `/uploads/products/${file.filename}`;
          const [imgResult] = await conn.query(
            `INSERT INTO Product_image (Image_url, Is_primary, Alt_text) VALUES (?, ?, ?)`,
            [imageUrl, isPrimary, alt]
          );
          const imageId = imgResult.insertId;

          await conn.query(
            `INSERT INTO Product_Detail (Product_id, Product_image_id) VALUES (?, ?)`,
            [id, imageId]
          );
        }
      };

      await saveImageAndDetail(mainImageFile, 1, 'Imagen principal');
      await saveImageAndDetail(infoImageFile, 0, 'Imagen de características');

      await conn.commit();
      return true;
    } catch (error) {
      await conn.rollback();
      throw new Error(`Error al actualizar producto con imágenes: ${error.message}`);
    } finally {
      conn.release();
    }
  },


  // 🔥 Actualizar un producto existente
  update: async (id, productData) => {
    const { Name, Slug, Description, Is_active, labels = '', state } = productData;

    try {
      const [result] = await db.query(
        `UPDATE Product
         SET Name = ?, Slug = ?, Description = ?, Is_active = ?, labels = ?, state = ?, Updated_at = NOW()
         WHERE Id = ?`,
        [Name, Slug, Description, Is_active, labels, state, id]
      );

      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al actualizar producto: ${error.message}`);
    }
  },

  // 🔥 Eliminar un producto (soft delete)
  delete: async (id) => {
    try {
      const [result] = await db.query(
        `UPDATE Product
         SET Is_active = 0, Updated_at = NOW()
         WHERE Id = ?`,
        [id]
      );

      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar producto: ${error.message}`);
    }
  }
};

module.exports = ProductModel;
