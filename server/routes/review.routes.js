const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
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

// @route   POST /api/reviews
// @desc    Create new review
// @access  Private
router.post('/', protect, [
  body('bookingId').notEmpty().withMessage('Booking ID is required'),
  body('rating.overall')
    .isInt({ min: 1, max: 5 })
    .withMessage('Overall rating must be between 1 and 5'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Review comment is required')
    .isLength({ max: 5000 })
    .withMessage('Comment cannot exceed 5000 characters'),
  validate
], asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body;

  // Check if booking exists
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found'
    });
  }

  // Check if user is the guest
  if (booking.guest.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'You can only review your own bookings'
    });
  }

  // Check if booking is completed
  if (booking.status !== 'completed') {
    return res.status(400).json({
      success: false,
      message: 'You can only review completed stays'
    });
  }

  // Check if review already exists for this booking
  const existingReview = await Review.findOne({ booking: bookingId });
  if (existingReview) {
    return res.status(400).json({
      success: false,
      message: 'You have already reviewed this stay'
    });
  }

  // Create review
  const review = await Review.create({
    listing: booking.listing,
    booking: bookingId,
    host: booking.host,
    reviewer: req.user._id,
    rating,
    comment,
    isVerified: true
  });

  // Update listing ratings
  await Review.updateListingRatings(booking.listing);

  // Populate and return
  const populatedReview = await Review.findById(review._id)
    .populate('reviewer', 'firstName lastName avatar createdAt');

  res.status(201).json({
    success: true,
    message: 'Review created successfully',
    data: populatedReview
  });
}));

// @route   GET /api/reviews/listing/:listingId
// @desc    Get reviews for a listing
// @access  Public
router.get('/listing/:listingId', asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  const { page = 1, limit = 10, sortBy = 'newest' } = req.query;

  // Check if listing exists
  const listing = await Listing.findById(listingId);
  if (!listing) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found'
    });
  }

  const result = await Review.getListingReviews(listingId, {
    page: parseInt(page),
    limit: parseInt(limit),
    sortBy
  });

  // Get rating breakdown
  const ratingStats = await Review.aggregate([
    { $match: { listing: listing._id } },
    {
      $group: {
        _id: null,
        avgCleanliness: { $avg: '$rating.cleanliness' },
        avgAccuracy: { $avg: '$rating.accuracy' },
        avgCommunication: { $avg: '$rating.communication' },
        avgLocation: { $avg: '$rating.location' },
        avgCheckIn: { $avg: '$rating.checkIn' },
        avgValue: { $avg: '$rating.value' },
        avgOverall: { $avg: '$rating.overall' },
        count: { $sum: 1 },
        fiveStar: { $sum: { $cond: [{ $eq: ['$rating.overall', 5] }, 1, 0] } },
        fourStar: { $sum: { $cond: [{ $eq: ['$rating.overall', 4] }, 1, 0] } },
        threeStar: { $sum: { $cond: [{ $eq: ['$rating.overall', 3] }, 1, 0] } },
        twoStar: { $sum: { $cond: [{ $eq: ['$rating.overall', 2] }, 1, 0] } },
        oneStar: { $sum: { $cond: [{ $eq: ['$rating.overall', 1] }, 1, 0] } }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      ...result,
      ratingStats: ratingStats[0] || null
    }
  });
}));

// @route   GET /api/reviews/my-reviews
// @desc    Get reviews written by current user
// @access  Private
router.get('/my-reviews', protect, asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const [reviews, total] = await Promise.all([
    Review.find({ reviewer: req.user._id })
      .populate('listing', 'title images location')
      .populate('host', 'firstName lastName avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean(),
    Review.countDocuments({ reviewer: req.user._id })
  ]);

  res.json({
    success: true,
    data: {
      reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    }
  });
}));

// @route   PUT /api/reviews/:id/host-response
// @desc    Host responds to a review
// @access  Private
router.put('/:id/host-response', protect, [
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Response comment is required')
    .isLength({ max: 5000 })
    .withMessage('Response cannot exceed 5000 characters'),
  validate
], asyncHandler(async (req, res) => {
  const { comment } = req.body;

  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found'
    });
  }

  // Check if user is the host
  if (review.host.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Only the host can respond to this review'
    });
  }

  // Check if host has already responded
  if (review.hostResponse && review.hostResponse.comment) {
    return res.status(400).json({
      success: false,
      message: 'You have already responded to this review'
    });
  }

  // Add host response
  review.hostResponse = {
    comment,
    respondedAt: new Date()
  };

  await review.save();

  // Populate and return
  const populatedReview = await Review.findById(review._id)
    .populate('reviewer', 'firstName lastName avatar createdAt');

  res.json({
    success: true,
    message: 'Response added successfully',
    data: populatedReview
  });
}));

module.exports = router;
