const { getWeatherData, getCoordinatesForCity, getWeatherSuggestions } = require('../services/weatherService');

// @desc    Get weather by city name or coordinates
// @route   GET /api/weather
const getWeather = async (req, res, next) => {
  try {
    const { city, lat, lng } = req.query;

    let targetLat = lat ? parseFloat(lat) : null;
    let targetLng = lng ? parseFloat(lng) : null;
    let targetName = city || 'Indore';

    if (city && (!targetLat || !targetLng)) {
      const geo = await getCoordinatesForCity(city);
      targetLat = geo.lat;
      targetLng = geo.lng;
      targetName = geo.name;
    } else if (!targetLat || !targetLng) {
      // Default to Indore coordinates
      targetLat = 22.7196;
      targetLng = 75.8577;
      targetName = 'Indore';
    }

    const weather = await getWeatherData(targetLat, targetLng, targetName);
    const suggestions = getWeatherSuggestions(weather);

    res.json({
      success: true,
      data: {
        ...weather,
        suggestions,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWeather,
};