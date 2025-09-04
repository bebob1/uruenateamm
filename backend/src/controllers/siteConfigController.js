const SiteConfigModel = require('../models/siteConfigModel');

const SiteConfigController = {
    // Obtener configuración
    getSiteConfig: async (req, res) => {
        try {
        const result = await SiteConfigModel.getAll();
        if (result.length === 0) {
            return res.status(404).json({ message: "No se encontró configuración." });
        }
        res.json(result[0]);
        } catch (error) {
        res.status(500).json({ message: error.message });
        }
    },
        // Actualizar solo Send
    updateSend: async (req, res) => {
        try {
            const { Send } = req.body;
            if (Send === undefined) {
                return res.status(400).json({ success: false, message: "Debe enviar el valor Send para actualizar." });
            }
            await SiteConfigModel.updateSend(Send);
            res.json({ success: true, message: "Valor Send actualizado correctamente." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    updateSendFree: async (req, res) => {
        try {
            const { Send_free } = req.body;
            if (Send_free === undefined) {
                return res.status(400).json({ success: false, message: "Debe enviar el valor Send_free para actualizar." });
            }
            await SiteConfigModel.updateSendFree(Send_free);
            res.json({ success: true, message: "Valor Send_free actualizado correctamente." });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

};

module.exports = SiteConfigController;