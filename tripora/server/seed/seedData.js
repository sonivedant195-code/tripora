const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Hotel = require('../models/Hotel');
const TouristPlace = require('../models/TouristPlace');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Trip = require('../models/Trip');
const Favorite = require('../models/Favorite');
const { touristPlaces: basePlaces, hotels: baseHotels } = require('./allCitiesData');
const { extraTouristPlaces, extraHotels } = require('./extraCitiesData');

// Merge base + extra data
const touristPlaces = [...basePlaces, ...extraTouristPlaces];
const hotels = [...baseHotels, ...extraHotels];

dotenv.config();

const seedInitialData = async () => {
  try {
    console.log('[Seed] Clearing existing records across all collections...');
    await User.deleteMany({});
    await Hotel.deleteMany({});
    await TouristPlace.deleteMany({});
    await Review.deleteMany({});
    await Booking.deleteMany({});
    await Trip.deleteMany({});
    await Favorite.deleteMany({});

    console.log('[Seed] Creating demo users...');
    const demoUser = await User.create({
      name: 'Aarav Sharma',
      email: 'demo@tripora.com',
      password: 'password123',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
      interests: ['History', 'Food', 'Nature'],
      bio: 'Explorer of historical architecture, scenic lakes, and street food trails across India.',
      homeCity: 'Indore, India',
    });

    const secondUser = await User.create({
      name: 'Priya Verma',
      email: 'priya@tripora.com',
      password: 'password123',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
      interests: ['Adventure', 'Photography', 'Shopping'],
      bio: 'Travel photographer chasing sunrise vistas, Himalayan trails, and bustling bazaars.',
      homeCity: 'Mumbai, India',
    });

    console.log(`[Seed] Inserting ${touristPlaces.length} tourist places across all 8 cities...`);
    const createdPlaces = await TouristPlace.insertMany(touristPlaces);
    console.log(`[Seed] Successfully created ${createdPlaces.length} tourist places.`);

    console.log(`[Seed] Inserting ${hotels.length} hotels across all 8 cities...`);
    const createdHotels = await Hotel.insertMany(hotels);
    console.log(`[Seed] Successfully created ${createdHotels.length} hotels.`);

    console.log('[Seed] Linking nearby city attractions to each hotel...');
    for (const h of createdHotels) {
      // Find attractions in the same city
      const cityAttractions = createdPlaces.filter(
        (p) => p.city.toLowerCase() === h.city.toLowerCase()
      );

      const placesWithDist = cityAttractions.map((p) => {
        const dLat = (p.coordinates.lat - h.coordinates.lat) * 111;
        const dLng = (p.coordinates.lng - h.coordinates.lng) * 102;
        const dist = Number(Math.max(0.8, Math.sqrt(dLat * dLat + dLng * dLng)).toFixed(1));
        return {
          name: p.name,
          distanceKm: dist,
          travelTimeMin: Math.max(5, Math.round(dist * 2.8)),
          placeRef: p._id,
        };
      });

      placesWithDist.sort((a, b) => a.distanceKm - b.distanceKm);
      h.nearbyAttractions = placesWithDist.slice(0, 5);
      await h.save();
    }

    console.log('[Seed] Inserting realistic reviews...');
    const grandPalace = createdHotels.find((h) => h.city === 'Indore');
    const rambagh = createdHotels.find((h) => h.city === 'Jaipur');
    const tajLake = createdHotels.find((h) => h.city === 'Udaipur');
    const tajMumbai = createdHotels.find((h) => h.city === 'Mumbai');

    const rajwada = createdPlaces.find((p) => p.name.includes('Rajwada'));
    const hawaMahal = createdPlaces.find((p) => p.name.includes('Hawa Mahal'));
    const bagaBeach = createdPlaces.find((p) => p.name.includes('Baga Beach'));
    const solang = createdPlaces.find((p) => p.name.includes('Solang'));

    const sampleReviews = [
      {
        user: demoUser._id,
        targetId: grandPalace._id,
        targetType: 'Hotel',
        rating: 5,
        title: 'Exceptional heritage stay with prime location!',
        comment: 'We stayed at The Grand Palace for 3 nights. The heritage decor is breathtaking, breakfast buffet had fresh hot poha and jalebis, and the staff helped us arrange a seamless cab to Rajwada Palace and Sarafa. Truly 5-star experience!',
        visitDate: new Date('2026-03-10'),
        helpfulVotes: 24,
      },
      {
        user: secondUser._id,
        targetId: rambagh._id,
        targetType: 'Hotel',
        rating: 5,
        title: 'Living like royal royalty in the Pink City!',
        comment: 'Rambagh Palace is the pinnacle of hospitality. Peacocks roaming on manicured lawns, grand arched courtyards, and dinner under the chandeliers at Suvarna Mahal. Worth every penny!',
        visitDate: new Date('2026-04-12'),
        helpfulVotes: 42,
      },
      {
        user: demoUser._id,
        targetId: rajwada._id,
        targetType: 'TouristPlace',
        rating: 5,
        title: 'Majestic seven-story monument! Must visit in Indore',
        comment: 'The craftsmanship of the wooden jharokhas and grand royal courtyard blew me away. Make sure to visit around 4 PM to capture soft golden-hour photos, then stroll right across to Sarafa market when night falls.',
        visitDate: new Date('2026-03-12'),
        helpfulVotes: 32,
      },
      {
        user: secondUser._id,
        targetId: hawaMahal._id,
        targetType: 'TouristPlace',
        rating: 5,
        title: 'Breathtaking 953 honeycomb windows!',
        comment: 'Stunning facade that looks like a pink crown in the morning sun. Sitting at the rooftop cafe directly opposite Hawa Mahal with a cup of spiced chai was one of the highlights of Rajasthan!',
        visitDate: new Date('2026-04-14'),
        helpfulVotes: 51,
      },
      {
        user: secondUser._id,
        targetId: bagaBeach._id,
        targetType: 'TouristPlace',
        rating: 5,
        title: 'Thrilling parasailing and vibrant beach shacks!',
        comment: 'Baga has an electric energy. The water sports were safe and thrilling, and having Goan prawn curry with sea breeze at Britto’s during sunset was unforgettable.',
        visitDate: new Date('2026-05-18'),
        helpfulVotes: 29,
      },
      {
        user: demoUser._id,
        targetId: solang._id,
        targetType: 'TouristPlace',
        rating: 5,
        title: 'Paragliding over Himalayan pine trees!',
        comment: 'Solang Valley offers unmatched mountain panoramas. The tandem paragliding gave an incredible bird’s-eye view of snow peaks and valley meadows.',
        visitDate: new Date('2026-06-02'),
        helpfulVotes: 38,
      },
    ];

    await Review.create(sampleReviews);

    console.log('[Seed] Creating demo sample bookings...');
    await Booking.create([
      {
        user: demoUser._id,
        hotel: grandPalace._id,
        roomType: 'Deluxe King Room',
        checkIn: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        checkOut: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        guests: 2,
        roomsCount: 1,
        nightlyRate: 3499,
        nights: 3,
        taxAndFees: 1259,
        totalPrice: 11756,
        status: 'confirmed',
        confirmationCode: 'TRP-IND-8942',
        guestDetails: {
          fullName: demoUser.name,
          email: demoUser.email,
          phone: '+91 98765 43210',
          specialRequests: 'High floor room facing sunrise if possible.',
        },
      },
      {
        user: demoUser._id,
        hotel: rambagh._id,
        roomType: 'Deluxe King Room',
        checkIn: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
        checkOut: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        guests: 2,
        roomsCount: 1,
        nightlyRate: 18500,
        nights: 2,
        taxAndFees: 4440,
        totalPrice: 41440,
        status: 'confirmed',
        confirmationCode: 'TRP-JPR-4819',
        guestDetails: {
          fullName: demoUser.name,
          email: demoUser.email,
          phone: '+91 98765 43210',
          specialRequests: 'Quiet suite overlooking palace garden.',
        },
      },
    ]);

    console.log('[Seed] Creating demo saved favorites...');
    await Favorite.create([
      {
        user: demoUser._id,
        itemType: 'Hotel',
        itemId: grandPalace._id,
        hotelRef: grandPalace._id,
      },
      {
        user: demoUser._id,
        itemType: 'Hotel',
        itemId: rambagh._id,
        hotelRef: rambagh._id,
      },
      {
        user: demoUser._id,
        itemType: 'TouristPlace',
        itemId: rajwada._id,
        placeRef: rajwada._id,
      },
      {
        user: demoUser._id,
        itemType: 'TouristPlace',
        itemId: hawaMahal._id,
        placeRef: hawaMahal._id,
      },
    ]);

    console.log('[Seed] All 8 cities seeded successfully with EXPANDED data!');
    console.log('[Seed] Demo Credentials: demo@tripora.com / password123');
  } catch (error) {
    console.error('[Seed] Error seeding data:', error.message);
    throw error;
  }
};

// If run directly via node seed/seedData.js
if (require.main === module) {
  const connectDB = require('../config/db');
  connectDB().then(async () => {
    await seedInitialData();
    console.log('[Seed] Process finished. Exiting...');
    process.exit(0);
  });
}

module.exports = { seedInitialData };
