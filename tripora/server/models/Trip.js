const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  time: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  placeRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TouristPlace',
  },
  location: String,
  travelDistance: String,
  travelDuration: String,
  weather: String,
  estimatedCost: {
    type: Number,
    default: 0,
  },
  category: String,
  notes: String,
});

const dayItinerarySchema = new mongoose.Schema({
  dayNumber: {
    type: Number,
    required: true,
  },
  date: Date,
  theme: String,
  activities: [activitySchema],
});

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    destination: {
      type: String,
      required: true,
      index: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    durationDays: {
      type: Number,
      required: true,
      default: 3,
    },
    budget: {
      type: Number,
      required: true,
    },
    travelers: {
      type: Number,
      required: true,
      default: 1,
    },
    interests: {
      type: [String],
      default: ['History', 'Food', 'Nature'],
    },
    selectedHotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
    },
    itinerary: [dayItinerarySchema],
    budgetBreakdown: {
      hotel: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      transport: { type: Number, default: 0 },
      activities: { type: Number, default: 0 },
      miscellaneous: { type: Number, default: 0 },
      totalEstimated: { type: Number, default: 0 },
      remaining: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ['upcoming', 'past', 'saved'],
      default: 'upcoming',
    },
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Trip', tripSchema);
