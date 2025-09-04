const express = require('express');
const router = express.Router();
const FlavorController = require('../controllers/flavorController');

router.get('/', FlavorController.getAllFlavors);
router.post('/', FlavorController.createFlavor);
router.put('/:id', FlavorController.updateFlavor);
router.delete('/:id', FlavorController.deleteFlavor);

module.exports = router;
