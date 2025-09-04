const db = require('../config/db');

const FlavorModel = {
  // Obtener todos los sabores
  getAll: async () => {
    try {
      const [result] = await db.query('SELECT * FROM Flavor');
      return result;
    } catch (error) {
      throw new Error(`Error al obtener sabores: ${error.message}`);
    }
  },

  // Obtener sabor por ID
  getById: async (id) => {
    try {
      const [result] = await db.query('SELECT * FROM Flavor WHERE Id = ?', [id]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener sabor: ${error.message}`);
    }
  },

  // Crear nuevo sabor
  create: async (name) => {
    try {
      const [result] = await db.query('INSERT INTO Flavor (Name) VALUES (?)', [name]);
      return { id: result.insertId, name };
    } catch (error) {
      throw new Error(`Error al crear sabor: ${error.message}`);
    }
  },

  // Agregar en FlavorModel
update: async (id, name) => {
  try {
    const [result] = await db.query('UPDATE Flavor SET Name = ? WHERE Id = ?', [name, id]);
    return result.affectedRows > 0;
  } catch (error) {
    throw new Error(`Error al actualizar sabor: ${error.message}`);
  }
},

  // Eliminar sabor
  delete: async (id) => {
    try {
      const [result] = await db.query('DELETE FROM Flavor WHERE Id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar sabor: ${error.message}`);
    }
  }
};

module.exports = FlavorModel;
