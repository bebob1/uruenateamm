const express = require('express');
const router = express.Router();
const ProductImageController = require('../controllers/productImageController');

router.get('/:id', ProductImageController.getImagesByProduct);
router.post('/', ProductImageController.createImage);

module.exports = router;