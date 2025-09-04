const express = require('express');
const router = express.Router();
const passport = require('passport');
const UserController = require('../controllers/userController');
const { authenticateToken } = require('../middlewares/authMiddleware'); // ✅ NUEVO
const { User } = require('lucide-react');

// Rutas protegidas
router.get('/profile', authenticateToken, UserController.getLoggedUser); // ✅ NUEVO
router.put('/profile', authenticateToken, UserController.updateLoggedUser); // ✅ NUEVO
// CRUD de usuarios
router.get('/', UserController.getAllUsers);
router.post('/', UserController.createUser);
router.get('/:id', UserController.getUserById);
router.post('/correo', UserController.getUserByEmail);
router.get('/recuPss/:token', UserController.verifyToken);
router.post('/recuPss/update', UserController.updatePassword);
router.post('/generateTokenPss', UserController.generatePasswordResetToken);
router.get('/phone/:id', UserController.getPhone);
router.put('/phone/', UserController.updatePhone);

// Login tradicional
router.post('/auth/login', UserController.loginUser);
router.post('/auth/register', UserController.registerUser);

// Login con Google
router.get('/auth/google',passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/auth/google/callback',passport.authenticate('google', { failureRedirect: '/login' }), UserController.googleCallback);

module.exports = router;
