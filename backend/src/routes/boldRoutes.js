const express = require('express');
const router = express.Router();
const { generateBoldConfig } = require('../controllers/boldController');
// const { PaymentController } = require('../controllers/paymentController');

router.post('/bold/config', generateBoldConfig);
// router.post("/bold/webhook", PaymentController.boldWebhook);

module.exports = router;
