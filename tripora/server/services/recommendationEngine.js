const { calculateDistanceKm } = require('./routingService');

// Map user interest tags to tourist place categories
const interestToCategoryMap = {
  History: ['Historical'],
  Food: ['Food'],
  Nature: ['Nature'],
  Shopping: ['Shopping'],
  Adventure: ['Adventure'],
  Family: ['Entertainment', 'Nature', 'Historical'],
  Photography: ['Historical', 'Nature', 'Hidden Gems'],
  'Budget travel': ['Historical', 'Nature', 'Food'],
  Culture: ['Historical', 'Food'],
  Luxury: ['Shopping', 'Entertainment'],
};

const scorePlaceForUser = (place, userInterests = [], userCoordinates = null, currentWeather = null) => {
  let score = 0;

  // 1. Base score from rating and popularity (0-50 pts)
  score += (place.rating || 4.0) * 8; // e.g. 4.8 * 8 = 38.4
  score += Math.min(15, ((place.popularityScore || 80) / 100) * 15);

  // 2. Interest alignment score (0-30 pts)
  if (userInterests && userInterests.length > 0) {
    let matchCount = 0;
    userInterests.forEach((interest) => {
      const relevantCategories = interestToCategoryMap[interest] || [];
      if (relevantCategories.includes(place.category)) {
        matchCount++;
      }
      if (place.tags && place.tags.some((tag) => tag.toLowerCase().includes(interest.toLowerCase()))) {
        matchCount++;
      }
    });
    score += Math.min(30, matchCount * 12);
  } else {
    // Default baseline if user has no interests configured yet
    score += 15;
  }

  // 3. Proximity score (0-15 pts) if user location is provided
  if (userCoordinates && place.coordinates) {
    const dist = calculateDistanceKm(
      userCoordinates.lat,
      userCoordinates.lng,
      place.coordinates.lat,
      place.coordinates.lng
    );
    if (dist < 3) score += 15;
    else if (dist < 7) score += 10;
    else if (dist < 15) score += 5;
  } else {
    score += 10;
  }

  // 4. Weather affinity adjustment (-10 to +10 pts)
  if (currentWeather) {
    const isRaining =
      currentWeather.current?.rainProbability > 40 ||
      (currentWeather.current?.condition || '').toLowerCase().includes('rain');
    if (isRaining) {
      if (place.isIndoor || place.category === 'Food' || place.category === 'Shopping') {
        score += 10; // Favor indoor and dining during rain
      } else if (place.category === 'Nature' || place.category === 'Adventure') {
        score -= 10;
      }
    } else {
      if (place.category === 'Nature' || place.category === 'Historical') {
        score += 5;
      }
    }
  }

  return Math.round(score);
};

const getPersonalizedRecommendations = (places, userInterests = [], userCoordinates = null, currentWeather = null, limit = 6) => {
  const scored = places.map((place) => ({
    place,
    recommendationScore: scorePlaceForUser(place, userInterests, userCoordinates, currentWeather),
  }));

  // Sort descending by calculated score
  scored.sort((a, b) => b.recommendationScore - a.recommendationScore);

  return scored.slice(0, limit).map((item) => ({
    ...item.place.toObject ? item.place.toObject() : item.place,
    recommendationScore: item.recommendationScore,
    matchReason: getMatchReason(item.place, userInterests),
  }));
};

const getMatchReason = (place, userInterests = []) => {
  const matching = userInterests.filter((interest) => {
    const cats = interestToCategoryMap[interest] || [];
    return cats.includes(place.category);
  });

  if (matching.length > 0) {
    return `Matches your interest in ${matching.join(' & ')}`;
  }
  if (place.rating >= 4.7) {
    return 'Top-rated community favorite (4.7+ ★)';
  }
  if (place.isHiddenGem) {
    return 'Curated hidden gem';
  }
  return 'Popular landmark in city';
};

module.exports = {
  getPersonalizedRecommendations,
  scorePlaceForUser,
};