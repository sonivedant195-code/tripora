const TouristPlace = require('../models/TouristPlace');
const Hotel = require('../models/Hotel');
const { calculateDistanceKm } = require('../services/routingService');
const { getPersonalizedRecommendations } = require('../services/recommendationEngine');
const { getWeatherData } = require('../services/weatherService');

// @desc    Get all tourist places with search, filter, and sort
// @route   GET /api/places
const getPlaces = async (req, res, next) => {
  try {
    const { category, city, search, isHiddenGem, isTrending, sortBy } = req.query;

    let query = {};

    if (city && city.trim() !== '') {
      query.city = { $regex: city.trim(), $options: 'i' };
    }

    if (category && category !== 'All') {
      if (category === 'Hidden Gems') {
        query.isHiddenGem = true;
      } else {
        query.category = category;
      }
    }

    if (isHiddenGem === 'true') {
      query.isHiddenGem = true;
    }

    if (isTrending === 'true') {
      query.isTrending = true;
    }

    if (search && search.trim() !== '') {
      const term = search.trim();
      query.$or = [
        { name: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { tags: { $in: [new RegExp(term, 'i')] } },
      ];
    }

    let sortOptions = { rating: -1, reviewCount: -1 };
    if (sortBy === 'rating') sortOptions = { rating: -1 };
    else if (sortBy === 'popularity') sortOptions = { popularityScore: -1, reviewCount: -1 };
    else if (sortBy === 'name') sortOptions = { name: 1 };

    const places = await TouristPlace.find(query).sort(sortOptions);

    res.json({
      success: true,
      count: places.length,
      data: places,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single place by ID with nearby hotels & restaurants
// @route   GET /api/places/:id
const getPlaceById = async (req, res, next) => {
  try {
    const place = await TouristPlace.findById(req.params.id);
    if (!place) {
      return res.status(404).json({ success: false, message: 'Tourist place not found' });
    }

    // Find nearby hotels in same city or within 10km
    const cityHotels = await Hotel.find({ city: { $regex: new RegExp(`^${place.city}$`, 'i') } }).limit(5);
    const enrichedHotels = cityHotels.map((h) => {
      const dist = calculateDistanceKm(
        place.coordinates.lat,
        place.coordinates.lng,
        h.coordinates.lat,
        h.coordinates.lng
      );
      return {
        _id: h._id,
        name: h.name,
        image: h.images[0],
        rating: h.rating,
        pricePerNight: h.pricePerNight,
        distanceKm: dist,
        coordinates: h.coordinates,
      };
    });

    enrichedHotels.sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      success: true,
      data: {
        ...place.toObject(),
        nearbyHotels: enrichedHotels,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trending places
// @route   GET /api/places/trending
const getTrendingPlaces = async (req, res, next) => {
  try {
    const { city } = req.query;
    let query = { $or: [{ isTrending: true }, { popularityScore: { $gte: 85 } }] };
    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    const trending = await TouristPlace.find(query)
      .sort({ reviewCount: -1, rating: -1 })
      .limit(6);

    res.json({
      success: true,
      data: trending,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get hidden gems
// @route   GET /api/places/hidden-gems
const getHiddenGems = async (req, res, next) => {
  try {
    const { city } = req.query;
    let query = { isHiddenGem: true };
    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    const gems = await TouristPlace.find(query).sort({ rating: -1 }).limit(6);

    res.json({
      success: true,
      data: gems,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get personalized recommendations
// @route   GET /api/places/recommendations
const getRecommendations = async (req, res, next) => {
  try {
    const { city, interests, lat, lng } = req.query;
    let query = {};
    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    const allPlaces = await TouristPlace.find(query);

    // Determine user interests from query or authenticated user
    let userInterests = [];
    if (interests) {
      userInterests = Array.isArray(interests) ? interests : interests.split(',');
    } else if (req.user && req.user.interests) {
      userInterests = req.user.interests;
    } else {
      userInterests = ['History', 'Food', 'Nature'];
    }

    // Determine weather context if city coordinates available
    let weatherData = null;
    if (allPlaces.length > 0) {
      const sample = allPlaces[0];
      weatherData = await getWeatherData(sample.coordinates.lat, sample.coordinates.lng, sample.city);
    }

    const userCoords = lat && lng ? { lat: parseFloat(lat), lng: parseFloat(lng) } : null;

    const recommended = getPersonalizedRecommendations(
      allPlaces,
      userInterests,
      userCoords,
      weatherData,
      8
    );

    res.json({
      success: true,
      userInterests,
      count: recommended.length,
      data: recommended,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get nearby places by coordinates
// @route   GET /api/places/nearby
const getNearbyPlaces = async (req, res, next) => {
  try {
    const { lat, lng, radius = 25 } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'Latitude and longitude are required' });
    }

    const centerLat = parseFloat(lat);
    const centerLng = parseFloat(lng);
    const radiusKm = parseFloat(radius);

    const places = await TouristPlace.find();
    const filtered = places
      .map((p) => {
        const dist = calculateDistanceKm(centerLat, centerLng, p.coordinates.lat, p.coordinates.lng);
        return {
          ...p.toObject(),
          distanceKm: dist,
        };
      })
      .filter((p) => p.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      success: true,
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlaces,
  getPlaceById,
  getTrendingPlaces,
  getHiddenGems,
  getRecommendations,
  getNearbyPlaces,
};