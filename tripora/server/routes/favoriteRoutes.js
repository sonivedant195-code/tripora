const express = require('express');
const router = express.Router();
const { toggleFavorite, getFavorites, removeFavorite } = require('../controllers/favoriteController');
const { protect } = require('../middleware/authMiddleware');

router.post('/toggle', protect, toggleFavorite);
router.get('/', protect, getFavorites);
router.delete('/:id', protect, removeFavorite);

module.exports = router;