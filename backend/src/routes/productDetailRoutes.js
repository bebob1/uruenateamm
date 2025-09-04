const express = require('express');
const router = express.Router();
const ProductDetailController = require('../controllers/productDetailController');
const upload = require('../middlewares/multer'); // Tu middleware de multer

// Obtener todos los detalles
router.get('/', ProductDetailController.getAllDetails);

// Obtener detalles por ID de producto
router.get('/:productId', ProductDetailController.getDetailsByProductId);

// Crear nuevo detalle (con imagen)
router.post('/', upload.single('image'), ProductDetailController.createDetail);

// Actualizar detalle específico
router.put('/:id', upload.single('image'), ProductDetailController.updateDetail);

// Eliminar detalle específico
router.delete('/:id', ProductDetailController.deleteDetail);

// Eliminar todos los detalles de un producto
router.delete('/product/:productId', ProductDetailController.deleteDetailByProductId);

module.exports = router;