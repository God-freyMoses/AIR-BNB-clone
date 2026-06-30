const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: [true, 'Listing is required']
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking is required']
  },
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Host is required']
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Reviewer is required']
  },
  rating: {
    overall: {
      type: Number,
      required: [true, 'Overall rating is required'],
      min: 1,
      max: 5
    },
    cleanliness: {
      type: Number,
      min: 1,
      max: 5
    },
    accuracy: {
      type: Number,
      min: 1,
      max: 5
    },
    communication: {
      type: Number,
      min: 1,
      max: 5
    },
    location: {
      type: Number,
      min: 1,
      max: 5
    },
    checkIn: {
      type: Number,
      min: 1,
      max: 5
    },
    value: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    maxlength: [5000, 'Comment cannot exceed 5000 characters']
  },
  hostResponse: {
    comment: {
      type: String,
      maxlength: [5000, 'Response cannot exceed 5000 characters']
    },
    respondedAt: {
      type: Date
    }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  helpfulCount: {
    type: Number,
    default: 0
  },
  helpfulVotes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    votedAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate average rating
reviewSchema.pre('save', function(next) {
  const ratings = [
    this.rating.cleanliness,
    this.rating.accuracy,
    this.rating.communication,
    this.rating.location,
    this.rating.checkIn,
    this.rating.value
  ].filter(r => r !== undefined);

  if (ratings.length > 0) {
    const sum = ratings.reduce((a, b) => a + b, 0);
    this.rating.overall = Math.round((sum / ratings.length) * 10) / 10;
  }

  this.updatedAt = Date.now();
  next();
});

// Static method to update listing ratings
reviewSchema.statics.updateListingRatings = async function(listingId) {
  const stats = await this.aggregate([
    { $match: { listing: listingId } },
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
        count: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    const Listing = require('./Listing');
    await Listing.findByIdAndUpdate(listingId, {
      'rating.cleanliness': Math.round(stats[0].avgCleanliness * 10) / 10,
      'rating.accuracy': Math.round(stats[0].avgAccuracy * 10) / 10,
      'rating.communication': Math.round(stats[0].avgCommunication * 10) / 10,
      'rating.location': Math.round(stats[0].avgLocation * 10) / 10,
      'rating.checkIn': Math.round(stats[0].avgCheckIn * 10) / 10,
      'rating.value': Math.round(stats[0].avgValue * 10) / 10,
      'rating.average': Math.round(stats[0].avgOverall * 10) / 10,
      'rating.count': stats[0].count
    });
  }
};

// Get reviews for a listing
reviewSchema.statics.getListingReviews = async function(listingId, options = {}) {
  const { page = 1, limit = 10, sortBy = 'newest' } = options;

  let sortOption = {};
  switch (sortBy) {
    case 'newest':
      sortOption = { createdAt: -1 };
      break;
    case 'oldest':
      sortOption = { createdAt: 1 };
      break;
    case 'highest':
      sortOption = { 'rating.overall': -1 };
      break;
    case 'lowest':
      sortOption = { 'rating.overall': 1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  const [reviews, total] = await Promise.all([
    this.find({ listing: listingId })
      .populate('reviewer', 'firstName lastName avatar createdAt')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    this.countDocuments({ listing: listingId })
  ]);

  return {
    reviews,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
      limit
    }
  };
};

// Indexes for faster queries
reviewSchema.index({ listing: 1 });
reviewSchema.index({ reviewer: 1 });
reviewSchema.index({ booking: 1 });
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ 'rating.overall': -1 });

module.exports = mongoose.model('Review', reviewSchema);
