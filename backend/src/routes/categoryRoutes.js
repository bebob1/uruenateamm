const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/categoryController');

// Obtener todas las categorías
router.get('/', CategoryController.getAllCategories);

// Obtener categoría por ID
router.get('/:id', CategoryController.getCategoryById);

// Obtener categoría por slug
router.get('/slug/:slug', CategoryController.getCategoryBySlug);

// Crear nueva categoría
router.post('/', CategoryController.createCategory);

// Actualizar categoría
router.put('/:id', CategoryController.updateCategory);

// Eliminar categoría
router.delete('/:id', CategoryController.deleteCategory);

module.exports = router;