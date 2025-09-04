const express = require('express');
const cors = require('cors');
require('dotenv').config();
const path = require('path');
const passport = require('passport');
const session = require('express-session');
require('./config/passport');
const productRoutes = require('./routes/productRoutes');
const { BASE_URL } = require('../src/config/config');

const app = express();
const paymentRoutes = require('./routes/payments');

// 👉 Configuración de CORS segura
const corsOptions = {
  //origin: ['https://uruenateam.com'], // o tu dominio productivo
  origin: [`${BASE_URL}`], // o tu dominio productivo
  credentials: true
};
app.use(cors(corsOptions));
const webhookRoutes = require('./routes/webhookRoutes');
app.use('/', webhookRoutes);

// Middlewares
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../frontend/build')));

// Rutas existentes
app.use(session({ secret: 'mi_secreto', resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());
// ✅ MANTENER SOLO ESTA LÍNEA (con path.join para ruta absoluta):
app.use('/uploads/products', express.static(path.join(__dirname, '../uploads/products')));



const userRoutes = require('./routes/userRoutes');
const verifyOrigin = require('./middlewares/verifyOrigin');
const verifyAppKey = require('./middlewares/verifyAppKey');
const cartRoutes = require('./routes/cartRoutes');
const boldRoutes = require('./routes/boldRoutes');
const siteConfigRoutes = require('./routes/siteConfigRoutes');

// Aplica verificación solo si NO es el callback de Google
app.use('/api', (req, res, next) => {
  const skipPaths = [
    '/users/auth/google/callback',
  ];

  if (skipPaths.includes(req.path)) {
    return next();
  }

  return verifyOrigin(req, res, next);
});

app.use('/api/users', userRoutes);

app.use('/api/', siteConfigRoutes);

app.use('/api/products', productRoutes); // ✅ aquí se conecta correctamente

app.use('/api/detail', require('./routes/productDetailRoutes'));

app.use('/api/orders', require('./routes/orderRoutes'));

app.use('/api/categories', require('./routes/categoryRoutes'));

app.use('/api/sizes', require('./routes/sizeRoutes'));

app.use('/api/flavors', require('./routes/flavorRoutes'));

app.use('/api/productsdetails', require('./routes/productDetailRoutes'));

app.use('/api/reviews', require('./routes/productReviewRoutes'))

app.use('/api/cart', cartRoutes);

app.use('/api', boldRoutes);

app.get("/api/config/boldk", (req, res) => {
    res.json({
        boldApiKey: process.env.BOLD_API_KEY,
    });
});

// endpoint
app.get('/api/productos', (req, res) => {
  res.json({ productos: [] });
});

app.get("/Ordenes/:anything", (req, res) => {
  res.redirect("/Ordenes");
});

// Ruta catch-all: sirve React app para todas las rutas no API
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/build/index.html'));
});

// Test endpoint
app.get('/', (req, res) => res.send('API funcionando 🚀'));
	
// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Algo salió mal'
  });
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
    message: `La ruta ${req.originalUrl} no existe`
  });
});

module.exports = app;

