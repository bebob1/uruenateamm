const express = require('express');
const router = express.Router();
const SiteConfigController = require('../controllers/siteConfigController');

// Ruta para obtener la configuración actual
router.get('/site-config', SiteConfigController.getSiteConfig);

// Ruta para actualizar solo Send
router.put('/site-config/send', SiteConfigController.updateSend);

// Ruta para actualizar solo Send_free
router.put('/site-config/send-free', SiteConfigController.updateSendFree);

module.exports = router;
