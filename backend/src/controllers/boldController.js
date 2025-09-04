const HashService = require('../services/hashService');

const generateBoldConfig = async (req, res) => {
    try {
        const { amount, currency = 'COP' } = req.body;

        if (!amount) {
        return res.status(400).json({ error: 'Amount requerido' });
        }

        const orderId = HashService.generateUniqueOrderId();
        const hash = HashService.generateIntegrityHash(orderId, amount, currency);
        const apiKey = HashService.getApiKey();

        return res.json({
        success: true,
        data: {
            orderId,
            hash,
            apiKey,
        },
        });
    } catch (error) {
        console.error('Error generando datos para Bold:', error);
        return res.status(500).json({ success: false, error: 'Error interno del servidor' });
    }
};

module.exports = { generateBoldConfig };