const mongoose = require('mongoose');

const touristPlaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a place name'],
      trim: true,
    },
    shortDescription: {
      type: String,
      required: true,
    },
    description: {
      type: String,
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
    category: {
      type: String,
      required: true,
      enum: ['Historical', 'Nature', 'Food', 'Shopping', 'Adventure', 'Entertainment', 'Hidden Gems'],
      index: true,
    },
    images: {
      type: [String],
      required: true,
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
    openingHours: {
      type: String,
      default: '9:00 AM - 6:00 PM',
    },
    entryFee: {
      type: String,
      default: 'Free',
    },
    bestTimeToVisit: {
      type: String,
      default: 'October to March (Evening 4:00 PM - 7:00 PM)',
    },
    estimatedDuration: {
      type: String,
      default: '2 - 3 hours',
    },
    isHiddenGem: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    whyVisit: {
      type: String,
      default: 'Authentic cultural heritage and picturesque photo opportunities.',
    },
    tags: [String],
    highlights: [String],
    isIndoor: {
      type: Boolean,
      default: false,
    },
    nearbyRestaurants: [
      {
        name: String,
        cuisine: String,
        rating: Number,
        distance: String,
      },
    ],
    popularityScore: {
      type: Number,
      default: 85,
    },
  },
  { timestamps: true }
);

touristPlaceSchema.index({ city: 1, category: 1, rating: -1 });

module.exports = mongoose.model('TouristPlace', touristPlaceSchema);
