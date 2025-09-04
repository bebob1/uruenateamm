const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const WebHookController = require('../controllers/webhookController');

// Rutas existentes
router.get('/', OrderController.getAllOrders);
router.get('/:id', OrderController.getOrderById);
router.post('/', OrderController.createOrder);
router.post('/detail', OrderController.transferCartToOrderController);
router.post('/lessStockDetail', OrderController.validateStockProductDetail);
router.post('/restoreStockDetail', OrderController.restoreStockProductDetail);
router.get('/orderId/detail/:id', OrderController.getDetailByOrder);
router.post('/updateP',authenticateToken, WebHookController.performPaymentUpdate);
router.put('/:id', OrderController.updateOrderState);

// ✅ Nueva ruta protegida para obtener órdenes del usuario autenticado
router.get('/profile/me', authenticateToken, OrderController.getOrdersByToken);

router.get('/:id/products', OrderController.getOrderProducts);

module.exports = router;
