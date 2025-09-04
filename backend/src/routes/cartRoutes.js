const express = require('express');
const router = express.Router();
const CartController = require('../controllers/cartController');

router.post('/add', CartController.addToCart);
router.put('/update/:itemId', CartController.updateQuantity);
router.delete('/delete/:itemId', CartController.deleteItem);
router.get('/user/:userId', CartController.getCartByUser);
router.get('/id/:userId', CartController.getCartIdByUser);
router.post('/updateState', CartController.updateState);
router.get('/items/:cartId', CartController.getCartItems);

module.exports = router;

