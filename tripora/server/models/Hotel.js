const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomType: {
    type: String,
    required: true,
    enum: ['Deluxe King Room', 'Executive Suite', 'Standard Queen Room', 'Family Luxury Suite', 'Presidential Suite'],
    default: 'Deluxe King Room',
  },
  price: {
    type: Number,
    required: true,
  },
  capacity: {
    type: Number,
    default: 2,
  },
  bedType: {
    type: String,
    default: '1 King Bed',
  },
  amenities: [String],
  image: String,
  availableCount: {
    type: Number,
    default: 5,
  },
});

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a hotel name'],
      trim: true,
    },
    tagline: {
      type: String,
      default: 'A premier stay experience',
    },
    description: {
      type: String,
      required: true,
    },
    images: {
      type: [String],
      required: true,
    },
    city: {
      type: String,
      required: true,
      index: true,
    },
    address: {
      type: String,
      required: true,
    },
    distanceFromCenterKm: {
      type: Number,
      required: true,
      default: 1.5,
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 1,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    pricePerNight: {
      type: Number,
      required: true,
    },
    hotelType: {
      type: String,
      enum: ['Luxury', 'Boutique', 'Resort', 'Business', 'Heritage', 'Budget'],
      default: 'Luxury',
    },
    amenities: {
      type: [String],
      default: ['Free WiFi', 'Breakfast Included', 'Swimming Pool', 'Fitness Center', 'Free Parking', 'Restaurant', 'Spa', 'Air Conditioning'],
    },
    rooms: [roomSchema],
    nearbyAttractions: [
      {
        name: String,
        distanceKm: Number,
        travelTimeMin: Number,
        placeRef: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'TouristPlace',
        },
      },
    ],
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

hotelSchema.index({ city: 1, rating: -1, pricePerNight: 1 });

module.exports = mongoose.model('Hotel', hotelSchema);
