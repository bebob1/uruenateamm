const express = require('express');
const router = express.Router();
const { generateBoldConfig } = require('../controllers/boldController');

// Ruta para generar configuración de Bold
router.post('/bold/config', generateBoldConfig);

// Ruta para webhook de Bold (opcional - para confirmación de pagos)
router.post('/bold/webhook', (req, res) => {
  try {
    console.log('Webhook Bold recibido:', req.body);
    
    // Aquí puedes procesar la confirmación del pago
    // Validar el hash de integridad
    // Actualizar el estado del pedido en tu base de datos
    
    res.status(200).json({ message: 'Webhook procesado' });
  } catch (error) {
    console.error('Error procesando webhook:', error);
    res.status(500).json({ error: 'Error procesando webhook' });
  }
});

module.exports = router;