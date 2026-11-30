const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');

// Generate realistic booking reference (e.g. TRP-IND-8932)
const generateConfirmationCode = (cityPrefix = 'TRP') => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const randomChars = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${cityPrefix}-${randomChars}-${randomDigits}`;
};

// @desc    Create a hotel room booking
// @route   POST /api/bookings
const createBooking = async (req, res, next) => {
  try {
    const {
      hotelId,
      roomType,
      checkIn,
      checkOut,
      guests,
      roomsCount = 1,
      guestDetails,
    } = req.body;

    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found' });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const diffTime = Math.abs(checkOutDate - checkInDate);
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // Calculate room price
    const matchedRoom = hotel.rooms.find((r) => r.roomType === roomType);
    const nightlyRate = matchedRoom ? matchedRoom.price : hotel.pricePerNight;
    const baseTotal = nightlyRate * nights * roomsCount;
    const taxAndFees = Math.round(baseTotal * 0.12); // 12% GST / hospitality service tax
    const totalPrice = baseTotal + taxAndFees;

    const confirmationCode = generateConfirmationCode(hotel.city.substring(0, 3).toUpperCase());

    const booking = await Booking.create({
      user: req.user.id,
      hotel: hotelId,
      roomType: roomType || 'Deluxe King Room',
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: guests || 2,
      roomsCount,
      nightlyRate,
      nights,
      taxAndFees,
      totalPrice,
      status: 'confirmed',
      confirmationCode,
      guestDetails: {
        fullName: guestDetails?.fullName || req.user.name,
        email: guestDetails?.email || req.user.email,
        phone: guestDetails?.phone || '+91 98765 43210',
        specialRequests: guestDetails?.specialRequests || 'Non-smoking quiet room requested.',
      },
    });

    const populated = await Booking.findById(booking._id).populate('hotel', 'name city address images rating coordinates');

    res.status(201).json({
      success: true,
      message: 'Hotel room reserved successfully! Your booking is confirmed.',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's bookings
// @route   GET /api/bookings/my
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('hotel', 'name city address images rating coordinates')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id })
      .populate('hotel', 'name city address images rating amenities coordinates');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking reservation not found' });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully.',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};