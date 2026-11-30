const Trip = require('../models/Trip');
const TouristPlace = require('../models/TouristPlace');
const Hotel = require('../models/Hotel');
const { getWeatherData } = require('../services/weatherService');
const { calculateDistanceKm } = require('../services/routingService');

// @desc    Generate a custom multi-day smart itinerary & budget breakdown
// @route   POST /api/trips/generate
const generateTripPlan = async (req, res, next) => {
  try {
    const {
      destination = 'Indore',
      durationDays = 3,
      budget = 10000,
      travelers = 1,
      interests = ['History', 'Food', 'Nature'],
      startDate,
    } = req.body;

    const daysCount = Math.min(7, Math.max(1, parseInt(durationDays)));
    const totalBudget = Math.max(1000, parseFloat(budget));
    const travelerCount = Math.max(1, parseInt(travelers));

    // Fetch places matching destination
    let availablePlaces = await TouristPlace.find({
      city: { $regex: destination.trim(), $options: 'i' },
    });

    if (availablePlaces.length === 0) {
      // Fallback to all places if specific destination isn't populated
      availablePlaces = await TouristPlace.find();
    }

    // Fetch candidate hotel
    const hotel = await Hotel.findOne({
      city: { $regex: destination.trim(), $options: 'i' },
    }).sort({ rating: -1 });

    // Fetch weather data for destination
    const samplePlace = availablePlaces[0];
    const lat = samplePlace ? samplePlace.coordinates.lat : 22.7196;
    const lng = samplePlace ? samplePlace.coordinates.lng : 75.8577;
    const weatherData = await getWeatherData(lat, lng, destination);

    // Filter and score places based on selected interests
    const scoredPlaces = availablePlaces.map((place) => {
      let affinity = 1;
      interests.forEach((interest) => {
        if (
          place.category.toLowerCase().includes(interest.toLowerCase()) ||
          (place.tags && place.tags.some((t) => t.toLowerCase().includes(interest.toLowerCase())))
        ) {
          affinity += 3;
        }
      });
      return {
        place,
        score: place.rating * 5 + place.popularityScore * 0.2 + affinity * 4,
      };
    });

    scoredPlaces.sort((a, b) => b.score - a.score);
    const sortedPlaces = scoredPlaces.map((s) => s.place);

    // Build day-by-day itinerary
    const itinerary = [];
    const usedPlaceIds = new Set();
    const tripStartDate = startDate ? new Date(startDate) : new Date();

    const timeSlots = [
      { time: '09:00 AM', defaultCategory: 'Historical', fallbackTitle: 'Morning Landmark Exploration', costFraction: 0.15 },
      { time: '01:00 PM', defaultCategory: 'Food', fallbackTitle: 'Traditional Lunch & Culinary Tour', costFraction: 0.20 },
      { time: '03:30 PM', defaultCategory: 'Nature', fallbackTitle: 'Scenic Garden & Lake Walk', costFraction: 0.15 },
      { time: '07:00 PM', defaultCategory: 'Food', fallbackTitle: 'Evening Night Market & Street Bites', costFraction: 0.25 },
    ];

    let placeIndex = 0;

    for (let d = 1; d <= daysCount; d++) {
      const dayDate = new Date(tripStartDate);
      dayDate.setDate(tripStartDate.getDate() + (d - 1));
      const dayForecast = weatherData.forecast[d - 1] || weatherData.forecast[0] || { condition: 'Sunny', maxTemp: 30 };

      const dayTheme =
        d === 1
          ? 'Royal Heritage, Palaces & Historic Grandeur'
          : d === 2
          ? 'Lakes, Greenery & Cultural Leisure'
          : 'Street Flavors, Vibrant Bazaars & Hidden Gems';

      const activities = [];

      for (let s = 0; s < timeSlots.length; s++) {
        const slot = timeSlots[s];
        let chosenPlace = null;

        // Try to pick an unused place matching slot interest
        for (let i = 0; i < sortedPlaces.length; i++) {
          const candidate = sortedPlaces[i];
          if (!usedPlaceIds.has(candidate._id.toString())) {
            chosenPlace = candidate;
            usedPlaceIds.add(candidate._id.toString());
            break;
          }
        }

        // If all used, pick from array cyclic
        if (!chosenPlace && sortedPlaces.length > 0) {
          chosenPlace = sortedPlaces[placeIndex % sortedPlaces.length];
          placeIndex++;
        }

        const hotelCoords = hotel ? hotel.coordinates : { lat: 22.7196, lng: 75.8577 };
        const placeCoords = chosenPlace ? chosenPlace.coordinates : hotelCoords;
        const distKm = calculateDistanceKm(hotelCoords.lat, hotelCoords.lng, placeCoords.lat, placeCoords.lng);
        const durationMin = Math.max(8, Math.round(distKm * 2.8));

        const estimatedCost = Math.round(
          (totalBudget * (0.35 / (daysCount * timeSlots.length))) * (slot.costFraction * 4) * travelerCount
        );

        activities.push({
          time: slot.time,
          title: chosenPlace ? chosenPlace.name : slot.fallbackTitle,
          placeRef: chosenPlace ? chosenPlace._id : null,
          location: chosenPlace ? chosenPlace.address : `${destination} City Center`,
          travelDistance: `${distKm} km`,
          travelDuration: `${durationMin} mins`,
          weather: `${dayForecast.maxTemp}°C ${dayForecast.condition}`,
          estimatedCost: Math.max(100, estimatedCost),
          category: chosenPlace ? chosenPlace.category : slot.defaultCategory,
          notes: chosenPlace
            ? chosenPlace.shortDescription
            : 'Explore local sights, take photography, and enjoy authentic cuisine.',
        });
      }

      itinerary.push({
        dayNumber: d,
        date: dayDate,
        theme: dayTheme,
        activities,
      });
    }

    // Budget Breakdown Calculation
    const hotelCost = Math.round(totalBudget * 0.42);
    const foodCost = Math.round(totalBudget * 0.22);
    const transportCost = Math.round(totalBudget * 0.14);
    const activitiesCost = Math.round(totalBudget * 0.14);
    const miscCost = Math.round(totalBudget * 0.05);
    const totalAllocated = hotelCost + foodCost + transportCost + activitiesCost + miscCost;
    const remaining = Math.max(0, totalBudget - totalAllocated);

    const budgetBreakdown = {
      hotel: hotelCost,
      food: foodCost,
      transport: transportCost,
      activities: activitiesCost,
      miscellaneous: miscCost,
      totalEstimated: totalAllocated,
      remaining: remaining,
      totalBudget: totalBudget,
      chartData: [
        { name: 'Hotel & Stay', value: hotelCost, color: '#0d9488' },
        { name: 'Food & Dining', value: foodCost, color: '#f97316' },
        { name: 'Transport & Cab', value: transportCost, color: '#0284c7' },
        { name: 'Activities & Entry', value: activitiesCost, color: '#8b5cf6' },
        { name: 'Buffer / Misc', value: miscCost, color: '#64748b' },
      ],
    };

    res.json({
      success: true,
      data: {
        title: `${durationDays}-Day Trip to ${destination}`,
        destination,
        startDate: tripStartDate,
        endDate: new Date(tripStartDate.getTime() + (daysCount - 1) * 24 * 60 * 60 * 1000),
        durationDays: daysCount,
        budget: totalBudget,
        travelers: travelerCount,
        interests,
        selectedHotel: hotel,
        itinerary,
        budgetBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save a trip plan to user's account
// @route   POST /api/trips
const createTrip = async (req, res, next) => {
  try {
    const tripData = {
      ...req.body,
      user: req.user.id,
    };

    const trip = await Trip.create(tripData);

    res.status(201).json({
      success: true,
      message: 'Trip saved to your profile!',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's trips
// @route   GET /api/trips
const getMyTrips = async (req, res, next) => {
  try {
    const trips = await Trip.find({ user: req.user.id })
      .populate('selectedHotel', 'name city pricePerNight images rating')
      .sort({ createdAt: -1 });

    const now = new Date();
    const categorized = {
      upcoming: [],
      past: [],
      saved: [],
    };

    trips.forEach((trip) => {
      const end = new Date(trip.endDate);
      if (trip.status === 'saved') {
        categorized.saved.push(trip);
      } else if (end < now) {
        categorized.past.push(trip);
      } else {
        categorized.upcoming.push(trip);
      }
    });

    res.json({
      success: true,
      count: trips.length,
      categorized,
      data: trips,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single trip by ID
// @route   GET /api/trips/:id
const getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user.id })
      .populate('selectedHotel')
      .populate('itinerary.activities.placeRef');

    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip plan not found' });
    }

    res.json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update trip
// @route   PUT /api/trips/:id
const updateTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    res.json({
      success: true,
      message: 'Trip updated successfully.',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete trip
// @route   DELETE /api/trips/:id
const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    res.json({
      success: true,
      message: 'Trip removed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateTripPlan,
  createTrip,
  getMyTrips,
  getTripById,
  updateTrip,
  deleteTrip,
};