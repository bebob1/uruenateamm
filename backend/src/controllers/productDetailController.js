const ProductDetailModel = require('../models/productDetailModel');
const ProductImageModel = require('../models/productImageModel');
const fs = require('fs');
const path = require('path');

const ProductDetailController = {
  // Obtener todos los detalles
  getAllDetails: async (req, res) => {
    try {
      const details = await ProductDetailModel.getAll();
      res.json({
        success: true,
        data: details
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Obtener detalle por ID
  getDetailById: async (req, res) => {
    try {
      const { id } = req.params;
      const detail = await ProductDetailModel.getById(id);

      if (!detail) {
        return res.status(404).json({
          success: false,
          message: 'Detalle no encontrado'
        });
      }

      res.json({
        success: true,
        data: detail
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Obtener detalles por ID de producto
  getDetailsByProductId: async (req, res) => {
    try {
      const { productId } = req.params;
      const details = await ProductDetailModel.getByProductId(productId);

      res.json({
        success: true,
        data: details
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

// Crear nuevo detalle
createDetail: async (req, res) => {
  try {
    const {
      Product_id,
      Category_id,
      SizeS_id,
      Flavor_id,
      Price,
      Discount = 0,
      Price_discount,
      Stock
    } = req.body;

    // Validación básica
    if (!Product_id || !Category_id || !Price || Stock === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Campos obligatorios: Product_id, Category_id, Price, Stock'
      });
    }

    console.log('Parámetros recibidos:', {
      Product_id,
      SizeS_id,
      Flavor_id,
      Category_id,
      Price,
      Stock
    });

    // Verificar duplicados SOLO si hay tamaño O sabor específicos
    let existing = null;
    try {
      // Convertir valores vacíos a null para la búsqueda
      const searchSizeId = SizeS_id && SizeS_id !== '' ? parseInt(SizeS_id) : null;
      const searchFlavorId = Flavor_id && Flavor_id !== '' ? parseInt(Flavor_id) : null;
      
      console.log('Buscando combinación existente con:', {
        Product_id: parseInt(Product_id),
        SizeS_id: searchSizeId,
        Flavor_id: searchFlavorId
      });

      // SOLO buscar duplicados si hay tamaño Y/O sabor específicos
      // Si ambos son null, permitir múltiples detalles
      if (searchSizeId !== null || searchFlavorId !== null) {
        console.log('Verificando duplicados porque hay tamaño o sabor específico...');
        
        existing = await ProductDetailModel.getDetailByComposite(
          parseInt(Product_id), 
          searchSizeId, 
          searchFlavorId
        );
        
        if (existing) {
          return res.status(400).json({
            success: false,
            message: `Ya existe un detalle con esta combinación: Producto ${Product_id}, Tamaño ${searchSizeId || 'Sin tamaño'}, Sabor ${searchFlavorId || 'Sin sabor'}`
          });
        }
      } else {
        console.log('Permitiendo múltiples detalles sin tamaño ni sabor específico');
        // Ambos son null - permitir crear múltiples detalles
        // No verificar duplicados en este caso
      }

      console.log('Resultado de búsqueda de duplicados:', existing || 'No se verificó (permitido)');

    } catch (duplicateError) {
      console.log('Error al verificar duplicados (continuando):', duplicateError.message);
      // No retornar error, solo log - continuar con la creación
    }

    let imageId = null;

    // Manejar imagen si se subió
    if (req.file) {
      try {
        // Crear registro en product_image
        const imageData = {
          Image_url: `/uploads/products/${req.file.filename}`,
          Is_primary: false,
          Alt_text: `Imagen de producto ${Product_id}`
        };
        
        const newImage = await ProductImageModel.create(imageData);
        imageId = newImage.id;
        console.log('Imagen creada con ID:', imageId);
      } catch (imageError) {
        // Si falla la creación de imagen, eliminar el archivo
        const imagePath = path.join(__dirname, '../../uploads/products', req.file.filename);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
        throw new Error(`Error al guardar imagen: ${imageError.message}`);
      }
    }

    const detailData = {
      Product_id: parseInt(Product_id),
      Category_id: parseInt(Category_id),
      SizeS_id: SizeS_id && SizeS_id !== '' ? parseInt(SizeS_id) : null,
      Flavor_id: Flavor_id && Flavor_id !== '' ? parseInt(Flavor_id) : null,
      Price: parseFloat(Price),
      Discount: parseFloat(Discount) / 100,
      Price_discount: Price_discount ? parseFloat(Price_discount) : null,
      Stock: parseInt(Stock),
      Product_image_id: imageId || null
    };

    console.log("detailData before insert:", detailData);

    const newDetail = await ProductDetailModel.create(detailData);

    res.status(201).json({
      success: true,
      message: 'Detalle creado exitosamente',
      data: newDetail
    });
  } catch (error) {
    console.error('Error en createDetail:', error);
    
    // Si hay error y se subió una imagen, eliminarla
    if (req.file) {
      const imagePath = path.join(__dirname, '../../uploads/products', req.file.filename);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
},

 // Actualizar detalle
updateDetail: async (req, res) => {
  try {
    const { id } = req.params;
    const {
      Category_id,
      SizeS_id,
      Flavor_id,
      Price,
      Discount = 0,
      Price_discount,
      Stock
    } = req.body;

    // Obtener el detalle actual
    const currentDetail = await ProductDetailModel.getById(id);
    if (!currentDetail) {
      return res.status(404).json({
        success: false,
        message: 'Detalle no encontrado'
      });
    }

    let imageId = currentDetail.Product_image_id;
    let oldImageId = null;

    // Si se sube una nueva imagen, primero la creamos
    if (req.file) {
      try {
        const imageData = {
          Image_url: `/uploads/products/${req.file.filename}`,
          Is_primary: false,
          Alt_text: `Imagen de producto actualizada`
        };

        const newImage = await ProductImageModel.create(imageData);
        imageId = newImage.id;
        oldImageId = currentDetail.Product_image_id; // Guardamos la anterior para eliminarla después

      } catch (imageError) {
        const imagePath = path.join(__dirname, '../../uploads/products', req.file.filename);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
        throw new Error(`Error al actualizar imagen: ${imageError.message}`);
      }
    }

    // Ahora sí actualizamos el detalle
    const updateData = {
      Category_id: Category_id ? parseInt(Category_id) : currentDetail.Category_id,
      SizeS_id: SizeS_id ? parseInt(SizeS_id) : currentDetail.SizeS_id,
      Flavor_id: Flavor_id ? parseInt(Flavor_id) : currentDetail.Flavor_id,
      Price: Price ? parseFloat(Price) : currentDetail.Price,
      Discount: Discount !== undefined ? parseFloat(Discount) / 100 : currentDetail.Discount,
      Price_discount: Price_discount ? parseFloat(Price_discount) : currentDetail.Price_discount,
      Stock: Stock !== undefined ? parseInt(Stock) : currentDetail.Stock,
      Product_image_id: imageId
    };

    const updated = await ProductDetailModel.update(id, updateData);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Error al actualizar detalle'
      });
    }

    // Solo después de actualizar, eliminamos la imagen anterior
    if (req.file && oldImageId) {
      const oldImageQuery = await ProductImageModel.getById(oldImageId);
      if (oldImageQuery && oldImageQuery.Image_url) {
        const oldFileName = path.basename(oldImageQuery.Image_url);
        const oldImagePath = path.join(__dirname, '../../uploads/products/', oldFileName);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      await ProductImageModel.delete(oldImageId);
    }

    res.json({
      success: true,
      message: 'Detalle actualizado exitosamente'
    });
  } catch (error) {
    // Si hay error y se subió una imagen nueva, eliminarla
    if (req.file) {
      const imagePath = path.join(__dirname, '../../uploads/products', req.file.filename);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
},


  // Eliminar detalle específico
  deleteDetail: async (req, res) => {
    try {
      const { id } = req.params;
      
      // Obtener el detalle antes de eliminarlo
      const detail = await ProductDetailModel.getById(id);
      if (!detail) {
        return res.status(404).json({
          success: false,
          message: 'Detalle no encontrado'
        });
      }

      const deleted = await ProductDetailModel.delete(id);

      if (deleted) {
        // Eliminar imagen asociada si existe
        if (detail.Product_image_id) {
          // Obtener información de la imagen para eliminar el archivo
          const imageQuery = await ProductImageModel.getById ? 
            await ProductImageModel.getById(detail.Product_image_id) : null;
          
          if (imageQuery && imageQuery.Image_url) {
            const fileName = path.basename(imageQuery.Image_url);
            const imagePath = path.join(__dirname, '../../uploads/products', fileName);
            if (fs.existsSync(imagePath)) {
              fs.unlinkSync(imagePath);
            }
          }
          
          // Eliminar registro de imagen
          await ProductImageModel.delete(detail.Product_image_id);
        }

        res.json({
          success: true,
          message: 'Detalle eliminado exitosamente'
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Error al eliminar detalle'
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Eliminar detalles por productId
  deleteDetailByProductId: async (req, res) => {
    try {
      const { productId } = req.params;
      
      // Obtener todos los detalles antes de eliminarlos
      const details = await ProductDetailModel.getByProductId(productId);
      
      const deleted = await ProductDetailModel.deleteByProductId(productId);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'No se encontraron detalles para este producto'
        });
      }

      // Eliminar todas las imágenes asociadas
      for (const detail of details) {
        if (detail.Product_image_id) {
          // Obtener información de la imagen
          const imageQuery = await ProductImageModel.getById ? 
            await ProductImageModel.getById(detail.Product_image_id) : null;
          
          if (imageQuery && imageQuery.Image_url) {
            const fileName = path.basename(imageQuery.Image_url);
            const imagePath = path.join(__dirname, '../../uploads/products', fileName);
            if (fs.existsSync(imagePath)) {
              fs.unlinkSync(imagePath);
            }
          }
          
          // Eliminar registro de imagen
          await ProductImageModel.delete(detail.Product_image_id);
        }
      }

      res.json({
        success: true,
        message: 'Detalle(s) eliminado(s) exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = ProductDetailController;