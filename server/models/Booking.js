const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: [true, 'Listing is required']
  },
  guest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Guest is required']
  },
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Host is required']
  },
  checkIn: {
    type: Date,
    required: [true, 'Check-in date is required']
  },
  checkOut: {
    type: Date,
    required: [true, 'Check-out date is required']
  },
  guests: {
    adults: {
      type: Number,
      required: true,
      min: 1
    },
    children: {
      type: Number,
      default: 0,
      min: 0
    },
    infants: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  pricing: {
    nightlyRate: {
      type: Number,
      required: true
    },
    nights: {
      type: Number,
      required: true
    },
    subtotal: {
      type: Number,
      required: true
    },
    cleaningFee: {
      type: Number,
      default: 0
    },
    serviceFee: {
      type: Number,
      default: 0
    },
    taxes: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  stripePaymentIntentId: {
    type: String
  },
  specialRequests: {
    type: String,
    maxlength: 1000
  },
  cancellationReason: {
    type: String
  },
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancelledAt: {
    type: Date
  },
  reviewReminderSent: {
    type: Boolean,
    default: false
  },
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

// Calculate nights between check-in and check-out
bookingSchema.pre('save', function(next) {
  if (this.isModified('checkIn') || this.isModified('checkOut')) {
    const oneDay = 24 * 60 * 60 * 1000;
    this.pricing.nights = Math.round((this.checkOut - this.checkIn) / oneDay);
    this.pricing.subtotal = this.pricing.nightlyRate * this.pricing.nights;
    this.pricing.total = this.pricing.subtotal + 
                        this.pricing.cleaningFee + 
                        this.pricing.serviceFee + 
                        this.pricing.taxes;
  }
  this.updatedAt = Date.now();
  next();
});

// Check for overlapping bookings
bookingSchema.statics.checkAvailability = async function(listingId, checkIn, checkOut, excludeBookingId = null) {
  const query = {
    listing: listingId,
    status: { $nin: ['cancelled'] },
    $or: [
      { checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } }
    ]
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const overlappingBookings = await this.find(query);
  return overlappingBookings.length === 0;
};

// Get bookings for a host
bookingSchema.statics.getHostBookings = async function(hostId, filters = {}) {
  const query = { host: hostId };
  
  if (filters.status) {
    query.status = filters.status;
  }
  
  if (filters.startDate && filters.endDate) {
    query.$or = [
      { checkIn: { $gte: new Date(filters.startDate), $lte: new Date(filters.endDate) } },
      { checkOut: { $gte: new Date(filters.startDate), $lte: new Date(filters.endDate) } }
    ];
  }

  return this.find(query)
    .populate('guest', 'firstName lastName avatar')
    .populate('listing', 'title images location price.perNight')
    .sort({ createdAt: -1 });
};

// Get bookings for a guest
bookingSchema.statics.getGuestBookings = async function(guestId, filters = {}) {
  const query = { guest: guestId };
  
  if (filters.status) {
    query.status = filters.status;
  }

  return this.find(query)
    .populate('host', 'firstName lastName avatar')
    .populate('listing', 'title images location price.perNight')
    .sort({ createdAt: -1 });
};

// Indexes for faster queries
bookingSchema.index({ listing: 1 });
bookingSchema.index({ guest: 1 });
bookingSchema.index({ host: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ checkIn: 1, checkOut: 1 });
bookingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
