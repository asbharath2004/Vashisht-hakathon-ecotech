const express = require('express');
const router = express.Router();
const { addFood, getFood, pickFood, deliverFood } = require('../controllers/foodController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// @route   POST /api/food
// @desc    Add new food with image
router.post('/', protect, upload.single('image'), addFood);

router.get('/', protect, getFood);
router.put('/pick/:id', protect, pickFood);
router.put('/deliver/:id', protect, deliverFood);

module.exports = router;

