const db = require('../config/db');

const CategoryModel = {
  // Obtener todas las categorías
  getAll: async () => {
    try {
      const [result] = await db.query('SELECT * FROM Category');
      return result;
    } catch (error) {
      throw new Error(`Error al obtener categorías: ${error.message}`);
    }
  },

  // Obtener una categoría por ID
  getById: async (id) => {
    try {
      const [result] = await db.query('SELECT * FROM Category WHERE Id = ?', [id]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener categoría: ${error.message}`);
    }
  },

  // Obtener categoría por slug
  getBySlug: async (slug) => {
    try {
      const [result] = await db.query('SELECT * FROM Category WHERE Slug = ?', [slug]);
      return result[0] || null;
    } catch (error) {
      throw new Error(`Error al obtener categoría por slug: ${error.message}`);
    }
  },

  // Crear una categoría
  create: async (categoryData) => {
    const { Name, Slug, Description } = categoryData;
    try {
      const [result] = await db.query(
        'INSERT INTO Category (Name, Slug, Description) VALUES (?, ?, ?)',
        [Name, Slug, Description]
      );

      // Obtenemos también el campo Created_at
      const [newCategory] = await db.query('SELECT * FROM Category WHERE Id = ?', [result.insertId]);
      return newCategory[0];
    } catch (error) {
      throw new Error(`Error al crear categoría: ${error.message}`);
    }
  },

  // Actualizar una categoría
  update: async (id, categoryData) => {
    const { Name, Slug, Description } = categoryData;
    try {
      const [result] = await db.query(
        'UPDATE Category SET Name = ?, Slug = ?, Description = ? WHERE Id = ?',
        [Name, Slug, Description, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al actualizar categoría: ${error.message}`);
    }
  },

  // Eliminar una categoría
  delete: async (id) => {
    try {
      const [result] = await db.query('DELETE FROM Category WHERE Id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error al eliminar categoría: ${error.message}`);
    }
  }
};

module.exports = CategoryModel;
