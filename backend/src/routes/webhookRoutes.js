const express = require('express');
const router = express.Router();
const { handleBoldWebhook } = require('../controllers/webhookController');

// Aplica express.raw SOLO a esta ruta
router.post(
    '/bold/webhook',
    express.raw({ type: 'application/json' }),
    handleBoldWebhook
);

module.exports = router;
