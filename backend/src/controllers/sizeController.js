const SizeModel = require('../models/sizeModel');

const SizeController = {
  getAllSizes: async (req, res) => {
    try {
      const sizes = await SizeModel.getAll();
      res.json({
        success: true,
        data: sizes
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  getSizeById: async (req, res) => {
    try {
      const { id } = req.params;
      const size = await SizeModel.getById(id);

      if (!size) {
        return res.status(404).json({
          success: false,
          message: 'Tamaño no encontrado'
        });
      }

      res.json({
        success: true,
        data: size
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  createSize: async (req, res) => {
    try {
      const { Name } = req.body;

      if (!Name) {
        return res.status(400).json({
          success: false,
          message: 'El nombre del tamaño es obligatorio'
        });
      }

      const newSize = await SizeModel.create(Name);
      res.status(201).json({
        success: true,
        message: 'Tamaño creado exitosamente',
        data: newSize
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Agregar en SizeController
updateSize: async (req, res) => {
  try {
    const { id } = req.params;
    const { Name } = req.body;

    if (!Name) {
      return res.status(400).json({
        success: false,
        message: 'El nombre del tamaño es obligatorio'
      });
    }

    const updated = await SizeModel.update(id, Name);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Tamaño no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Tamaño actualizado exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
},

  deleteSize: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await SizeModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Tamaño no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Tamaño eliminado exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = SizeController;
