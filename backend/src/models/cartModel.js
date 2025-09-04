// models/cartModel.js
const db = require('../config/db'); // Ajusta a tu archivo de conexión a la base de datos

const CartModel = {
    async getByUserId(userId) {
        const [rows] = await db.execute(
        "SELECT * FROM Cart WHERE User_id = ? AND state != 'No visible' ORDER BY Created_at DESC LIMIT 1",[userId]
        );
        return rows[0] || null;
    },

    async create({ userId, sessionId = null }) {
        const [result] = await db.execute(
            `INSERT INTO Cart (User_id, Session_id, Created_at, Updated_at)
            VALUES (?, ?, NOW(), NOW())`,
            [userId, sessionId]
        );


        const [newCart] = await db.execute(
        'SELECT * FROM Cart WHERE Id = ?',
        [result.insertId]
        );

        return newCart[0];
    },

    async delete(cartId) {
        await db.execute('DELETE FROM Cart WHERE Id = ?', [cartId]);
    },

    async updateTimestamp(cartId) {
        await db.execute('UPDATE Cart SET Updated_at = NOW() WHERE Id = ?', [cartId]);
    },

    async getCartIdByUserId(userId) {
        const [rows] = await db.execute(
        "SELECT Id FROM Cart WHERE User_id = ? AND state = 'Visible' LIMIT 1",
        [userId]
        );
        return rows[0] || null;
    },
      // Actualizar estado de orden
    updateState: async (id, newState) => {
        try {
        const [result] = await db.query(
            'UPDATE Cart SET State = ? WHERE Id = ?',
            [newState, id]
        );
        return result.affectedRows > 0;
        } catch (error) {
        throw new Error(`Error al actualizar estado: ${error.message}`);
        }
    }
};

module.exports = CartModel;
