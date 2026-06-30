const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Listing = require('../models/Listing');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Private
router.post('/', protect, [
  body('listingId').notEmpty().withMessage('Listing ID is required'),
  body('checkIn').isISO8601().withMessage('Valid check-in date is required'),
  body('checkOut').isISO8601().withMessage('Valid check-out date is required'),
  body('guests.adults').isInt({ min: 1 }).withMessage('At least 1 adult is required'),
  validate
], asyncHandler(async (req, res) => {
  const { listingId, checkIn, checkOut, guests, specialRequests } = req.body;

  // Check if listing exists
  const listing = await Listing.findById(listingId);
  if (!listing) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found'
    });
  }

  // Check if listing is published
  if (!listing.isPublished) {
    return res.status(400).json({
      success: false,
      message: 'Listing is not available for booking'
    });
  }

  // Check if user is not the host
  if (listing.host.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: 'You cannot book your own listing'
    });
  }

  // Check check-in date is in the future
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  if (checkInDate < now) {
    return res.status(400).json({
      success: false,
      message: 'Check-in date must be in the future'
    });
  }

  // Check check-out is after check-in
  if (checkOutDate <= checkInDate) {
    return res.status(400).json({
      success: false,
      message: 'Check-out date must be after check-in date'
    });
  }

  // Check availability
  const isAvailable = await Booking.checkAvailability(
    listingId,
    checkInDate,
    checkOutDate
  );

  if (!isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'Selected dates are not available'
    });
  }

  // Check capacity
  const totalGuests = (guests.adults || 0) + (guests.children || 0);
  if (totalGuests > listing.capacity.maxGuests) {
    return res.status(400).json({
      success: false,
      message: `Maximum ${listing.capacity.maxGuests} guests allowed`
    });
  }

  // Calculate pricing
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
  const subtotal = listing.price.perNight * nights;
  const cleaningFee = listing.price.cleaningFee || 0;
  const serviceFee = Math.round(subtotal * 0.14); // 14% service fee
  const taxes = Math.round((subtotal + cleaningFee + serviceFee) * 0.10); // 10% tax
  const total = subtotal + cleaningFee + serviceFee + taxes;

  // Create booking
  const booking = await Booking.create({
    listing: listingId,
    guest: req.user._id,
    host: listing.host,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests: {
      adults: guests.adults || 1,
      children: guests.children || 0,
      infants: guests.infants || 0
    },
    pricing: {
      nightlyRate: listing.price.perNight,
      nights,
      subtotal,
      cleaningFee,
      serviceFee,
      taxes,
      total,
      currency: listing.price.currency || 'USD'
    },
    specialRequests,
    status: 'pending'
  });

  // Populate and return
  const populatedBooking = await Booking.findById(booking._id)
    .populate('listing', 'title images location price.perNight')
    .populate('host', 'firstName lastName avatar');

  res.status(201).json({
    success: true,
    message: 'Booking created successfully',
    data: populatedBooking
  });
}));

// @route   GET /api/bookings
// @desc    Get user's bookings (as guest)
// @access  Private
router.get('/', protect, asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;

  const filters = {};
  if (status) filters.status = status;

  const bookings = await Booking.getGuestBookings(req.user._id, {
    ...filters,
    page: parseInt(page),
    limit: parseInt(limit)
  });

  res.json({
    success: true,
    data: bookings
  });
}));

// @route   GET /api/bookings/host
// @desc    Get bookings for host's listings
// @access  Private
router.get('/host', protect, asyncHandler(async (req, res) => {
  const { status, startDate, endDate, page = 1, limit = 10 } = req.query;

  const filters = {};
  if (status) filters.status = status;
  if (startDate) filters.startDate = startDate;
  if (endDate) filters.endDate = endDate;

  const bookings = await Booking.getHostBookings(req.user._id, {
    ...filters,
    page: parseInt(page),
    limit: parseInt(limit)
  });

  res.json({
    success: true,
    data: bookings
  });
}));

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get('/:id', protect, asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('listing', 'title images location price.perNight host')
    .populate('guest', 'firstName lastName avatar')
    .populate('host', 'firstName lastName avatar');

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found'
    });
  }

  // Check if user is guest, host, or admin
  const isGuest = booking.guest._id.toString() === req.user._id.toString();
  const isHost = booking.host._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isGuest && !isHost && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to view this booking'
    });
  }

  res.json({
    success: true,
    data: booking
  });
}));

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel booking
// @access  Private
router.put('/:id/cancel', protect, asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found'
    });
  }

  // Check if user is guest, host, or admin
  const isGuest = booking.guest.toString() === req.user._id.toString();
  const isHost = booking.host.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isGuest && !isHost && !isAdmin) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to cancel this booking'
    });
  }

  // Check if booking can be cancelled
  if (booking.status === 'cancelled') {
    return res.status(400).json({
      success: false,
      message: 'Booking is already cancelled'
    });
  }

  if (booking.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: 'Cannot cancel a completed booking'
    });
  }

  // Update booking
  booking.status = 'cancelled';
  booking.cancellationReason = reason;
  booking.cancelledBy = req.user._id;
  booking.cancelledAt = new Date();

  await booking.save();

  res.json({
    success: true,
    message: 'Booking cancelled successfully'
  });
}));

module.exports = router;
