const ProductReviewModel = require('../models/productReviewModel');

const ProductReviewController = {
  // Obtener reviews por producto
  getReviewsByProduct: async (req, res) => {
    try {
      const { productId } = req.params;
      const reviews = await ProductReviewModel.getByProductId(productId);
      const rating = await ProductReviewModel.getAverageRating(productId);
      
      res.json({
        success: true,
        data: {
          reviews,
          averageRating: rating.average,
          totalReviews: rating.total
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },
  
  // Crear nuevo review
  createReview: async (req, res) => {
    try {
      const { Product_id, Rating, Review_text, Reviewer_name } = req.body;
      const User_id = req.userId;
      
      if (!Product_id || !Rating || Rating < 1 || Rating > 5) {
        return res.status(400).json({
          success: false,
          message: 'ID del producto y rating válido (1-5) son requeridos'
        });
      }
      
      const Is_verified = true; // Puedes validar si el usuario realmente compró el producto
      
      const newReview = await ProductReviewModel.create({
        Product_id,
        User_id, // Agregado si lo necesitas en el modelo
        Rating,
        Review_text,
        Reviewer_name,
        Is_verified
      });
      
      res.status(201).json({
        success: true,
        message: 'Review creado exitosamente',
        data: newReview
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }, // ← COMA AGREGADA AQUÍ
  
  // Eliminar review
  deleteReview: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Validar que req.user existe
      const userId = req.user?.id || req.userId;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Usuario no autenticado o token inválido'
        });
      }
      
      // Convertir id a número
      const reviewId = parseInt(id);
      
      if (isNaN(reviewId)) {
        return res.status(400).json({
          success: false,
          message: 'ID de reseña inválido'
        });
      }
      
      // IMPORTANTE: Obtener el nombre del usuario del token
      const reviewerName = req.user?.name || req.user?.username || req.user?.userName;
      
      if (!reviewerName) {
        return res.status(400).json({
          success: false,
          message: 'No se pudo obtener el nombre del usuario del token'
        });
      }
      
      console.log('🔍 DEBUG - Deleting review ID:', reviewId, 'for reviewer:', reviewerName);
      
      // Usar reviewerName en lugar de userId
      const deleted = await ProductReviewModel.deleteByUser(reviewId, reviewerName);
      
      if (!deleted) {
        return res.status(403).json({
          success: false,
          message: 'No tienes permiso para eliminar esta reseña o no existe'
        });
      }
      
      res.json({
        success: true,
        message: 'Review eliminado exitosamente'
      });
    } catch (error) {
      console.error('❌ Error deleting review:', error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = ProductReviewController;