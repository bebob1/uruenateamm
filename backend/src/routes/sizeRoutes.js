const express = require("express");
const router = express.Router();
const SizeController = require("../controllers/sizeController");

router.get("/", SizeController.getAllSizes);
router.post("/", SizeController.createSize);
router.put('/:id', SizeController.updateSize);
router.delete('/:id', SizeController.deleteSize);

module.exports = router;
