const CategoryModel = require('../models/categoryModel')

const CategoryController = {
  // Obtener todas las categorías
  getAllCategories: async (req, res) => {
    try {
      const categories = await CategoryModel.getAll();
      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Obtener categoría por ID
  getCategoryById: async (req, res) => {
    try {
      const { id } = req.params;
      const category = await CategoryModel.getById(id);
      
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Categoría no encontrada'
        });
      }

      res.json({
        success: true,
        data: category
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Obtener categoría por slug
  getCategoryBySlug: async (req, res) => {
    try {
      const { slug } = req.params;
      const category = await CategoryModel.getBySlug(slug);
      
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Categoría no encontrada'
        });
      }

      res.json({
        success: true,
        data: category
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Crear nueva categoría
  createCategory: async (req, res) => {
    try {
      const { Name, Slug, Description } = req.body;
      
      if (!Name || !Slug) {
        return res.status(400).json({
          success: false,
          message: 'Nombre y slug son requeridos'
        });
      }

      const newCategory = await CategoryModel.create({
        Name, Slug, Description
      });

      res.status(201).json({
        success: true,
        message: 'Categoría creada exitosamente',
        data: newCategory
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Actualizar categoría
  updateCategory: async (req, res) => {
    try {
      const { id } = req.params;
      const { Name, Slug, Description } = req.body;

      const updated = await CategoryModel.update(id, {
        Name, Slug, Description
      });

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Categoría no encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Categoría actualizada exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Eliminar categoría
  deleteCategory: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await CategoryModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Categoría no encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Categoría eliminada exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = CategoryController;
