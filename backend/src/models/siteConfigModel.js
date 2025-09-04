const db = require('../config/db');

const SiteConfigModel = {   
    // Obtener valores de envío y envío gratuito
    getAll: async () => {
        try {
            const id = 1;
            const [result] = await db.query('SELECT Send, Send_free FROM Site_config WHERE Id = ?', [id]);
            return result;
        } catch (error) {
            throw new Error(`Error al obtener los valores: ${error.message}`);
        }
    },

    updateSend: async (newSend) => {
        try {
        const id = 1;
        const [result] = await db.query('UPDATE Site_config SET Send = ? WHERE Id = ?', [newSend, id]);
        return result;
        } catch (error) {
        throw new Error(`Error al obtener los valores: ${error.message}`);
        }
    },

    updateSendFree: async (newSendFree) => {
        try {
        const id = 1;
        const [result] = await db.query('UPDATE Site_config SET Send_free = ? WHERE Id = ?', [newSendFree, id]);
        return result;
        } catch (error) {
        throw new Error(`Error al obtener los valores: ${error.message}`);
        }
    },


};

module.exports = SiteConfigModel;
