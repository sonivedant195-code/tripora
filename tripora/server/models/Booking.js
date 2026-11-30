const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true,
    },
    roomType: {
      type: String,
      required: true,
      default: 'Deluxe King Room',
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
      required: true,
    },
    guests: {
      type: Number,
      required: true,
      default: 2,
    },
    roomsCount: {
      type: Number,
      required: true,
      default: 1,
    },
    nightlyRate: {
      type: Number,
      required: true,
    },
    nights: {
      type: Number,
      required: true,
      default: 1,
    },
    taxAndFees: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['confirmed', 'completed', 'cancelled'],
      default: 'confirmed',
    },
    confirmationCode: {
      type: String,
      required: true,
      unique: true,
    },
    guestDetails: {
      fullName: String,
      email: String,
      phone: String,
      specialRequests: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
