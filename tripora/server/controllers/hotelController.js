const Hotel = require('../models/Hotel');
const TouristPlace = require('../models/TouristPlace');
const { calculateDistanceKm } = require('../services/routingService');

// @desc    Get all hotels with search, filter, and sort
// @route   GET /api/hotels
const getHotels = async (req, res, next) => {
  try {
    const {
      destination,
      city,
      minPrice,
      maxPrice,
      rating,
      amenities,
      hotelType,
      sortBy,
      featured,
    } = req.query;

    let query = {};

    // Destination or City search (matches city, name, or address)
    const targetLoc = destination || city;
    if (targetLoc && targetLoc.trim() !== '') {
      const term = targetLoc.trim();
      query.$or = [
        { city: { $regex: term, $options: 'i' } },
        { name: { $regex: term, $options: 'i' } },
        { address: { $regex: term, $options: 'i' } },
      ];
    }

    // Price filtering
    if (minPrice || maxPrice) {
      query.pricePerNight = {};
      if (minPrice) query.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
    }

    // Rating filtering
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // Hotel Type
    if (hotelType && hotelType !== 'All') {
      query.hotelType = hotelType;
    }

    // Amenities filtering
    if (amenities) {
      const amenityList = Array.isArray(amenities) ? amenities : amenities.split(',');
      query.amenities = { $all: amenityList };
    }

    if (featured === 'true') {
      query.featured = true;
    }

    // Sorting
    let sortOptions = { rating: -1 }; // default: highest rated
    if (sortBy === 'price_asc') sortOptions = { pricePerNight: 1 };
    else if (sortBy === 'price_desc') sortOptions = { pricePerNight: -1 };
    else if (sortBy === 'distance') sortOptions = { distanceFromCenterKm: 1 };
    else if (sortBy === 'rating') sortOptions = { rating: -1, reviewCount: -1 };

    const hotels = await Hotel.find(query).sort(sortOptions);

    res.json({
      success: true,
      count: hotels.length,
      data: hotels,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single hotel by ID with populated nearby attractions
// @route   GET /api/hotels/:id
const getHotelById = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found' });
    }

    // Find nearby tourist places in the same city or within 15km
    const cityPlaces = await TouristPlace.find({ city: { $regex: new RegExp(`^${hotel.city}$`, 'i') } });

    // Calculate real distances and travel times to nearby attractions
    const enrichedNearby = cityPlaces.map((place) => {
      const distKm = calculateDistanceKm(
        hotel.coordinates.lat,
        hotel.coordinates.lng,
        place.coordinates.lat,
        place.coordinates.lng
      );
      const estMin = Math.max(5, Math.round(distKm * 2.8));
      return {
        _id: place._id,
        name: place.name,
        category: place.category,
        image: place.images[0] || '',
        rating: place.rating,
        distanceKm: distKm,
        travelTimeMin: estMin,
        coordinates: place.coordinates,
      };
    });

    // Sort by proximity
    enrichedNearby.sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      success: true,
      data: {
        ...hotel.toObject(),
        nearbyAttractions: enrichedNearby.slice(0, 6),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tourist places near a specific hotel
// @route   GET /api/hotels/:id/nearby
const getNearbyAttractionsForHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found' });
    }

    const places = await TouristPlace.find({ city: { $regex: new RegExp(`^${hotel.city}$`, 'i') } });
    const nearby = places.map((p) => {
      const distKm = calculateDistanceKm(hotel.coordinates.lat, hotel.coordinates.lng, p.coordinates.lat, p.coordinates.lng);
      return {
        _id: p._id,
        name: p.name,
        category: p.category,
        image: p.images[0],
        rating: p.rating,
        reviewCount: p.reviewCount,
        distanceKm: distKm,
        travelTimeMin: Math.max(5, Math.round(distKm * 2.8)),
        coordinates: p.coordinates,
      };
    });

    nearby.sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      success: true,
      count: nearby.length,
      data: nearby,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new hotel
// @route   POST /api/hotels
const createHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.create(req.body);
    res.status(201).json({ success: true, data: hotel });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHotels,
  getHotelById,
  getNearbyAttractionsForHotel,
  createHotel,
};