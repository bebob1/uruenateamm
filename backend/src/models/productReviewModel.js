const db = require('../config/db');

const ProductReviewModel = {
  getByProductId: async (productId) => {
    try {
      const [result] = await db.query('SELECT * FROM Product_review WHERE Product_id = ? ORDER BY Created_at DESC', [productId]);
      return result;
    } catch (error) {
      throw new Error(`Error al obtener reviews del producto: ${error.message}`);
    }
  },

create: async (reviewData) => {
  const { Product_id, Rating, Review_text, Reviewer_name, Is_verified} = reviewData;
  try {
    const [result] = await db.query(
      `INSERT INTO Product_review (Product_id, Rating, Review_text, Reviewer_name, Is_verified)
       VALUES (?, ?, ?, ?, ?)`,
      [Product_id, Rating, Review_text, Reviewer_name, Is_verified]
    );
    return { id: result.insertId, ...reviewData };
  } catch (error) {
    throw new Error(`Error al crear review: ${error.message}`);
  }
},

  getAverageRating: async (productId) => {
    try {
      const [result] = await db.query('SELECT AVG(Rating) as average, COUNT(*) as total FROM Product_review WHERE Product_id = ?', [productId]);
      return result[0];
    } catch (error) {
      throw new Error(`Error al obtener promedio de rating: ${error.message}`);
    }
  },

deleteByUser: async (reviewId, reviewerName) => {
    try {
      console.log('🔍 DEBUG - Model deleteByUser called with:', { reviewId, reviewerName });
      
      const [result] = await db.query(
        'DELETE FROM Product_review WHERE Id = ? AND Reviewer_name = ?',
        [reviewId, reviewerName]
      );
      
      console.log('🔍 DEBUG - Delete result:', result);
      console.log('🔍 DEBUG - Affected rows:', result.affectedRows);
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('❌ Error in deleteByUser model:', error);
      throw new Error(`Error al eliminar review: ${error.message}`);
    }
  }
};

module.exports = ProductReviewModel;