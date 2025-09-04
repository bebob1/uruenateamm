const ProductModel = require('../models/productModel');

const ProductController = {
  // 🔥 Obtener todos los productos con categoría e imagen principal
  getAllProducts: async (req, res) => {
    try {
      const products = await ProductModel.getAll();

      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error('Error en getAllProducts:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error al obtener productos'
      });
    }
    // En tu controlador, agrega un console.log temporal
  },

  // 🔥 Obtener productos por categoría
  getProductsByCategory: async (req, res) => {
    try {
      const { categoryId } = req.params;
      const products = await ProductModel.getByCategory(categoryId);

      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error('Error en getProductsByCategory:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error al obtener productos por categoría'
      });
    }
  },

  // 🔥 Obtener producto por ID con detalles completos
  getProductById: async (req, res) => {
    try {
      const { id } = req.params;
      const product = await ProductModel.getById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Producto no encontrado'
        });
      }

      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('Error en getProductById:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error al obtener el producto'
      });
    }
  },

  getAllForManagement: async (req, res) => {
    try {
      const products = await ProductModel.getAllForManagement();

      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error('Error en getAllProducts:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error al obtener productos'
      });
    }
  },

  // 🔥 Crear producto
 createProduct: async (req, res) => {
  try {
    const { Name, Slug, Description, Stock, Is_active, labels = '', state } = req.body;

    if (!Name || !Description) {
      return res.status(400).json({ success: false, message: 'Nombre y descripción son requeridos' });
    }

    const result = await ProductModel.createWithImages(
      { Name, Slug, Description, Stock, Is_active, labels, state },
      req.files?.mainImage?.[0],
      req.files?.infoImage?.[0]
    );

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      data: result
    });
  } catch (error) {
    console.error('Error en createProduct:', error.message);
    res.status(500).json({ success: false, message: 'Error al crear el producto' });
  }
},



 updateProduct: async (req, res) => {
  try {
    const { id } = req.params;
    const { Name, Slug, Description, Stock, Is_active, labels = '', state } = req.body;

    if (!Name || !Description) {
      return res.status(400).json({ success: false, message: 'Nombre y descripción son requeridos' });
    }

    const updated = await ProductModel.updateWithImages(
      id,
      { Name, Slug, Description, Stock, Is_active, labels, state },
      req.files?.mainImage?.[0],
      req.files?.infoImage?.[0]
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    res.json({ success: true, message: 'Producto actualizado correctamente' });
  } catch (error) {
    console.error('Error en updateProduct:', error.message);
    res.status(500).json({ success: false, message: 'Error al actualizar el producto' });
  }
},



  // 🔥 Eliminar producto
  deleteProduct: async (req, res) => {
    try {
      const { id } = req.params;

      const deleted = await ProductModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Producto no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Producto eliminado correctamente'
      });
    } catch (error) {
      console.error('Error en deleteProduct:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error al eliminar el producto'
      });
    }
  }
};

module.exports = ProductController;
