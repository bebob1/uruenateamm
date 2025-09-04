const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
// Ahora delegas al controlador
// router.post('/recover', UserController.recoverPassword);

module.exports = router;
