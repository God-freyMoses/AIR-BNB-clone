const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Listing = require('../models/Listing');
const { protect, hostOnly } = require('../middleware/auth');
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

// @route   GET /api/listings
// @desc    Get all listings with filters
// @access  Public
router.get('/', asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.json({
      success: true,
      data: {
        listings: [],
        pagination: {
          total: 0,
          page: Number(req.query.page) || 1,
          pages: 1,
          limit: Number(req.query.limit) || 20
        },
        database: 'unavailable'
      }
    });
  }

  const filters = {
    location: req.query.location,
    category: req.query.category,
    minPrice: req.query.minPrice,
    maxPrice: req.query.maxPrice,
    guests: req.query.guests,
    amenities: req.query.amenities ? req.query.amenities.split(',') : null,
    sortBy: req.query.sortBy,
    page: req.query.page,
    limit: req.query.limit
  };

  const result = await Listing.search(filters);

  res.json({
    success: true,
    data: result
  });
}));

// @route   GET /api/listings/featured
// @desc    Get featured listings
// @access  Public
router.get('/featured', asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.json({
      success: true,
      data: []
    });
  }

  const listings = await Listing.find({ isFeatured: true, isPublished: true })
    .populate('host', 'firstName lastName avatar')
    .limit(8);

  res.json({
    success: true,
    data: listings
  });
}));

// @route   GET /api/listings/categories
// @desc    Get all available categories
// @access  Public
router.get('/categories', (req, res) => {
  const categories = [
    'Beachfront',
    'Cabins',
    'Trending',
    'Islands',
    'Lakefront',
    'Tiny homes',
    'Amazing views',
    'Design',
    'Camping',
    'Castles',
    'Arctic',
    'Farms',
    'Luxe',
    'Treehouses',
    'Mansions',
    'Caves',
    'Houseboats',
    'Barns',
    'Containers',
    'Windmills'
  ];

  res.json({
    success: true,
    data: categories
  });
});

// @route   GET /api/listings/:id
// @desc    Get single listing by ID
// @access  Public
router.get('/:id', asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id)
    .populate('host', 'firstName lastName avatar about languages work createdAt')
    .populate({
      path: 'reviews',
      populate: {
        path: 'user',
        select: 'firstName lastName avatar createdAt'
      }
    });

  if (!listing) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found'
    });
  }

  // Only show published listings to public, unless user is host
  if (!listing.isPublished) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found'
    });
  }

  res.json({
    success: true,
    data: listing
  });
}));

// @route   POST /api/listings
// @desc    Create new listing
// @access  Private (Hosts only)
router.post('/', protect, hostOnly, [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 5000 })
    .withMessage('Description cannot exceed 5000 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required'),
  body('propertyType')
    .notEmpty()
    .withMessage('Property type is required'),
  body('location.address')
    .notEmpty()
    .withMessage('Address is required'),
  body('location.city')
    .notEmpty()
    .withMessage('City is required'),
  body('location.country')
    .notEmpty()
    .withMessage('Country is required'),
  body('price.perNight')
    .isNumeric()
    .withMessage('Price per night must be a number')
    .isFloat({ min: 1 })
    .withMessage('Price per night must be at least 1'),
  body('capacity.maxGuests')
    .isInt({ min: 1 })
    .withMessage('Maximum guests must be at least 1'),
  body('capacity.bedrooms')
    .isInt({ min: 0 })
    .withMessage('Bedrooms cannot be negative'),
  body('capacity.beds')
    .isInt({ min: 1 })
    .withMessage('Must have at least 1 bed'),
  body('capacity.bathrooms')
    .isFloat({ min: 0.5 })
    .withMessage('Must have at least 0.5 bathrooms'),
  validate
], asyncHandler(async (req, res) => {
  // Add host ID to listing
  req.body.host = req.user._id;

  const listing = await Listing.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Listing created successfully',
    data: listing
  });
}));

// @route   PUT /api/listings/:id
// @desc    Update listing
// @access  Private (Host of listing only)
router.put('/:id', protect, asyncHandler(async (req, res) => {
  let listing = await Listing.findById(req.params.id);

  if (!listing) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found'
    });
  }

  // Check if user is the host or admin
  if (listing.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this listing'
    });
  }

  // Prevent changing the host
  delete req.body.host;

  listing = await Listing.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: 'Listing updated successfully',
    data: listing
  });
}));

// @route   DELETE /api/listings/:id
// @desc    Delete listing
// @access  Private (Host of listing only)
router.delete('/:id', protect, asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);

  if (!listing) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found'
    });
  }

  // Check if user is the host or admin
  if (listing.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this listing'
    });
  }

  await listing.deleteOne();

  res.json({
    success: true,
    message: 'Listing deleted successfully'
  });
}));

// @route   PUT /api/listings/:id/publish
// @desc    Publish/unpublish listing
// @access  Private (Host of listing only)
router.put('/:id/publish', protect, asyncHandler(async (req, res) => {
  const { isPublished } = req.body;

  let listing = await Listing.findById(req.params.id);

  if (!listing) {
    return res.status(404).json({
      success: false,
      message: 'Listing not found'
    });
  }

  // Check if user is the host or admin
  if (listing.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this listing'
    });
  }

  listing.isPublished = isPublished;
  await listing.save();

  res.json({
    success: true,
    message: `Listing ${isPublished ? 'published' : 'unpublished'} successfully`,
    data: listing
  });
}));

module.exports = router;
