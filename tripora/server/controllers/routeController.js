const { getMultiRouteComparison } = require('../services/routingService');
const Hotel = require('../models/Hotel');
const TouristPlace = require('../models/TouristPlace');

// @desc    Compare routes between hotel (or custom point) and attraction
// @route   POST /api/routes/compare
const compareRoutes = async (req, res, next) => {
  try {
    const { origin, destination, originName, destinationName, hotelId, placeId } = req.body;

    let startCoords = origin;
    let endCoords = destination;
    let startName = originName || 'Origin Hotel';
    let endName = destinationName || 'Destination Attraction';

    if (hotelId) {
      const hotel = await Hotel.findById(hotelId);
      if (hotel) {
        startCoords = hotel.coordinates;
        startName = hotel.name;
      }
    }

    if (placeId) {
      const place = await TouristPlace.findById(placeId);
      if (place) {
        endCoords = place.coordinates;
        endName = place.name;
      }
    }

    if (!startCoords || !endCoords) {
      return res.status(400).json({
        success: false,
        message: 'Origin and destination coordinates are required.',
      });
    }

    const comparison = await getMultiRouteComparison(startCoords, endCoords, startName, endName);

    res.json({
      success: true,
      data: comparison,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  compareRoutes,
};