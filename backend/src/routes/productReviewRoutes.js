const express = require('express');
const router = express.Router();
const ProductReviewController = require('../controllers/productReviewController');
const { authenticateToken } = require('../middlewares/authMiddleware');

router.get('/:productId', ProductReviewController.getReviewsByProduct);
router.post('/', authenticateToken, ProductReviewController.createReview); // protegida
router.delete('/:id', authenticateToken, ProductReviewController.deleteReview); // protegida

module.exports = router;
