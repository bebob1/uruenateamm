const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productController');
const { authenticateToken, requireAdmin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/multer');

// Rutas públicas (para clientes)
router.get('/', ProductController.getAllProducts);  // getAll - productos activos

// Rutas protegidas (solo para admins)
router.get('/management', authenticateToken, ProductController.getAllForManagement); 


// Rutas públicas (para clientes)
router.get('/:id', ProductController.getProductById); // producto específico

// Rutas protegidas (solo para admins)
router.post(
  "/",
  authenticateToken,
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "infoImage", maxCount: 1 }
  ]),
  ProductController.createProduct
);

router.put(
  "/:id",
  authenticateToken,
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "infoImage", maxCount: 1 }
  ]),
  ProductController.updateProduct
);

router.delete('/:id', authenticateToken, ProductController.deleteProduct);

module.exports = router;