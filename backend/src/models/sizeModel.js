const db = require('../config/db');

const SizeModel = {
  // Obtener todos los tamaños
  getAll: async () => {
    try {
      const [result] = await db.query('SELECT * FROM Sizes');
      return result;
    } catch (error) {
      throw new Error(`Error al obtener tamaños: ${error.message}`);
    }
  },

  // Obtener tamaño por ID
  getById: async (id) => {
    try {
      const [result] = await db.query('SELECT * FROM Sizes WHERE Id = ?', [id]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener tamaño: ${error.message}`);
    }
  },

  // Crear nuevo tamaño
  create: async (name) => {
    try {
      const [result] = await db.query('INSERT INTO Sizes (Name) VALUES (?)', [name]);
      return { id: result.insertId, name };
    } catch (error) {
      throw new Error(`Error al crear tamaño: ${error.message}`);
    }
  },

  // Agregar en SizeModel
update: async (id, name) => {
  try {
    const [result] = await db.query('UPDATE Sizes SET Name = ? WHERE Id = ?', [name, id]);
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Error al actualizar tamaño: ${error.message}`);
  }
},

  // Eliminar tamaño
  delete: async (id) => {
    try {
      const [result] = await db.query('DELETE FROM Sizes WHERE Id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar tamaño: ${error.message}`);
    }
  }
};

module.exports = SizeModel;
