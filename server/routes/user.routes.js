const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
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

// @route   GET /api/users/me
// @desc    Get current user's profile
// @access  Private
router.get('/me', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('wishlist', 'title images location price.perNight rating.average');

  res.json({
    success: true,
    data: user
  });
}));

// @route   PUT /api/users/me
// @desc    Update current user's profile
// @access  Private
router.put('/me', protect, [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters'),
  body('phone')
    .optional()
    .trim(),
  body('about')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('About cannot exceed 500 characters'),
  body('languages')
    .optional()
    .isArray()
    .withMessage('Languages must be an array'),
  body('work')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Work cannot exceed 100 characters'),
  validate
], asyncHandler(async (req, res) => {
  const updateFields = {};
  const allowedFields = ['firstName', 'lastName', 'phone', 'about', 'languages', 'work', 'location'];

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      updateFields[field] = req.body[field];
    }
  });

  // Handle location object separately
  if (req.body.location) {
    if (req.body.location.city) updateFields['location.city'] = req.body.location.city;
    if (req.body.location.country) updateFields['location.country'] = req.body.location.country;
  }

  if (Object.keys(updateFields).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No valid fields to update'
    });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    updateFields,
    { new: true, runValidators: true }
  ).select('-password');

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: user
  });
}));

// @route   PUT /api/users/me/avatar
// @desc    Update user's avatar
// @access  Private
router.put('/me/avatar', protect, asyncHandler(async (req, res) => {
  const { avatarUrl } = req.body;

  if (!avatarUrl) {
    return res.status(400).json({
      success: false,
      message: 'Avatar URL is required'
    });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: avatarUrl },
    { new: true }
  ).select('-password');

  res.json({
    success: true,
    message: 'Avatar updated successfully',
    data: user
  });
}));

// @route   GET /api/users/me/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/me/wishlist', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'title images location price.perNight rating.average category');

  res.json({
    success: true,
    data: user.wishlist
  });
}));

// @route   POST /api/users/me/wishlist/:listingId
// @desc    Add listing to wishlist
// @access  Private
router.post('/me/wishlist/:listingId', protect, asyncHandler(async (req, res) => {
  const { listingId } = req.params;

  // Check if listing exists
  const listing = await Listing.findById(listingId);
  if (!listing) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found'
    });
  }

  // Check if already in wishlist
  const user = await User.findById(req.user._id);
  if (user.wishlist.includes(listingId)) {
    return res.status(400).json({
      success: false,
      message: 'Listing is already in your wishlist'
    });
  }

  // Add to wishlist
  user.wishlist.push(listingId);
  await user.save();

  res.json({
    success: true,
    message: 'Added to wishlist',
    data: listing
  });
}));

// @route   DELETE /api/users/me/wishlist/:listingId
// @desc    Remove listing from wishlist
// @access  Private
router.delete('/me/wishlist/:listingId', protect, asyncHandler(async (req, res) => {
  const { listingId } = req.params;

  const user = await User.findById(req.user._id);
  
  // Check if in wishlist
  const index = user.wishlist.indexOf(listingId);
  if (index === -1) {
    return res.status(400).json({
      success: false,
      message: 'Listing is not in your wishlist'
    });
  }

  // Remove from wishlist
  user.wishlist.splice(index, 1);
  await user.save();

  res.json({
    success: true,
    message: 'Removed from wishlist'
  });
}));

// @route   GET /api/users/:id
// @desc    Get public user profile
// @access  Public
router.get('/:id', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('firstName lastName avatar about languages work location createdAt');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.json({
    success: true,
    data: user
  });
}));

module.exports = router;
