const Favorite = require('../models/Favorite');
const Hotel = require('../models/Hotel');
const TouristPlace = require('../models/TouristPlace');

// @desc    Toggle favorite on/off
// @route   POST /api/favorites/toggle
const toggleFavorite = async (req, res, next) => {
  try {
    const { itemType, itemId } = req.body;

    if (!itemType || !itemId) {
      return res.status(400).json({ success: false, message: 'itemType and itemId are required.' });
    }

    const existing = await Favorite.findOne({
      user: req.user.id,
      itemType,
      itemId,
    });

    if (existing) {
      await Favorite.findByIdAndDelete(existing._id);
      return res.json({
        success: true,
        isFavorited: false,
        message: 'Removed from saved favorites.',
      });
    }

    const favoriteData = {
      user: req.user.id,
      itemType,
      itemId,
    };

    if (itemType === 'Hotel') favoriteData.hotelRef = itemId;
    if (itemType === 'TouristPlace') favoriteData.placeRef = itemId;

    const favorite = await Favorite.create(favoriteData);

    res.status(201).json({
      success: true,
      isFavorited: true,
      message: 'Saved to favorites!',
      data: favorite,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all favorites for logged in user
// @route   GET /api/favorites
const getFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ user: req.user.id })
      .populate('hotelRef')
      .populate('placeRef')
      .sort({ createdAt: -1 });

    const hotels = [];
    const places = [];

    favorites.forEach((fav) => {
      if (fav.itemType === 'Hotel' && fav.hotelRef) {
        hotels.push({
          ...fav.hotelRef.toObject(),
          favoriteId: fav._id,
        });
      } else if (fav.itemType === 'TouristPlace' && fav.placeRef) {
        places.push({
          ...fav.placeRef.toObject(),
          favoriteId: fav._id,
        });
      }
    });

    res.json({
      success: true,
      count: favorites.length,
      data: {
        all: favorites,
        hotels,
        places,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove favorite by ID
// @route   DELETE /api/favorites/:id
const removeFavorite = async (req, res, next) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!favorite) {
      return res.status(404).json({ success: false, message: 'Favorite not found' });
    }

    res.json({
      success: true,
      message: 'Item removed from favorites.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  toggleFavorite,
  getFavorites,
  removeFavorite,
};