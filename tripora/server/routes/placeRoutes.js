const express = require('express');
const router = express.Router();
const {
  getPlaces,
  getPlaceById,
  getTrendingPlaces,
  getHiddenGems,
  getRecommendations,
  getNearbyPlaces,
} = require('../controllers/placeController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.get('/', getPlaces);
router.get('/trending', getTrendingPlaces);
router.get('/hidden-gems', getHiddenGems);
router.get('/recommendations', optionalAuth, getRecommendations);
router.get('/nearby', getNearbyPlaces);
router.get('/:id', getPlaceById);

module.exports = router;