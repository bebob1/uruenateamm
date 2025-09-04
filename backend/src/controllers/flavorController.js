const FlavorModel = require('../models/flavorModel');

const FlavorController = {
  getAllFlavors: async (req, res) => {
    try {
      const flavors = await FlavorModel.getAll();
      res.json({
        success: true,
        data: flavors
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Agregar en FlavorController
updateFlavor: async (req, res) => {
  try {
    const { id } = req.params;
    const { Name } = req.body;

    if (!Name) {
      return res.status(400).json({
        success: false,
        message: 'El nombre del sabor es obligatorio'
      });
    }

    const updated = await FlavorModel.update(id, Name);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Sabor no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Sabor actualizado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
},

  getFlavorById: async (req, res) => {
    try {
      const { id } = req.params;
      const flavor = await FlavorModel.getById(id);

      if (!flavor) {
        return res.status(404).json({
          success: false,
          message: 'Sabor no encontrado'
        });
      }

      res.json({
        success: true,
        data: flavor
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  createFlavor: async (req, res) => {
    try {
      const { Name } = req.body;

      if (!Name) {
        return res.status(400).json({
          success: false,
          message: 'El nombre del sabor es obligatorio'
        });
      }

      const newFlavor = await FlavorModel.create(Name);
      res.status(201).json({
        success: true,
        message: 'Sabor creado exitosamente',
        data: newFlavor
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  deleteFlavor: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await FlavorModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Sabor no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Sabor eliminado exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = FlavorController;
