const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      required: true,
      enum: ['Hotel', 'TouristPlace'],
      index: true,
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating between 1 and 5'],
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      required: [true, 'Please provide a review title'],
      trim: true,
      maxlength: 120,
    },
    comment: {
      type: String,
      required: [true, 'Please provide a review comment'],
      maxlength: 2000,
    },
    visitDate: {
      type: Date,
      default: Date.now,
    },
    images: [String],
    helpfulVotes: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Prevent user from submitting multiple reviews for the same target
reviewSchema.index({ user: 1, targetId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
