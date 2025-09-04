const ProductImageModel = require('../models/productImageModel');

const ProductImageController = {
  // Obtener imágenes por producto
  getImagesByProduct: async (req, res) => {
    try {
      const { productId } = req.params;
      const images = await ProductImageModel.getByProductId(productId);
      
      res.json({
        success: true,
        data: images
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Crear nueva imagen
  createImage: async (req, res) => {
    try {
      const { Product_id, Image_url, Is_primary, Alt_text } = req.body;
      
      if (!Product_id || !Image_url) {
        return res.status(400).json({
          success: false,
          message: 'ID del producto y URL de imagen son requeridos'
        });
      }

      const newImage = await ProductImageModel.create({
        Product_id, Image_url, Is_primary, Alt_text
      });

      res.status(201).json({
        success: true,
        message: 'Imagen creada exitosamente',
        data: newImage
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Establecer imagen principal
  setPrimaryImage: async (req, res) => {
    try {
      const { id } = req.params;
      const { productId } = req.body;

      const updated = await ProductImageModel.setPrimary(id, productId);

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Imagen no encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Imagen principal establecida exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Eliminar imagen
  deleteImage: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await ProductImageModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Imagen no encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Imagen eliminada exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};


module.exports = ProductImageController;