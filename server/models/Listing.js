const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Host is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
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
    ]
  },
  propertyType: {
    type: String,
    required: [true, 'Property type is required'],
    enum: ['Entire place', 'Private room', 'Shared room']
  },
  location: {
    address: {
      type: String,
      required: [true, 'Address is required']
    },
    city: {
      type: String,
      required: [true, 'City is required']
    },
    state: String,
    country: {
      type: String,
      required: [true, 'Country is required']
    },
    zipCode: String,
    coordinates: {
      lat: {
        type: Number,
        required: [true, 'Latitude is required']
      },
      lng: {
        type: Number,
        required: [true, 'Longitude is required']
      }
    }
  },
  price: {
    perNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [1, 'Price must be at least 1']
    },
    cleaningFee: {
      type: Number,
      default: 0,
      min: 0
    },
    serviceFee: {
      type: Number,
      default: 0,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  capacity: {
    maxGuests: {
      type: Number,
      required: [true, 'Maximum guests is required'],
      min: [1, 'Must allow at least 1 guest']
    },
    bedrooms: {
      type: Number,
      required: [true, 'Number of bedrooms is required'],
      min: [0, 'Bedrooms cannot be negative']
    },
    beds: {
      type: Number,
      required: [true, 'Number of beds is required'],
      min: [1, 'Must have at least 1 bed']
    },
    bathrooms: {
      type: Number,
      required: [true, 'Number of bathrooms is required'],
      min: [0.5, 'Must have at least 0.5 bathrooms']
    }
  },
  amenities: [{
    type: String,
    enum: [
      'Wifi',
      'Kitchen',
      'Washer',
      'Dryer',
      'Air conditioning',
      'Heating',
      'Dedicated workspace',
      'TV',
      'Hair dryer',
      'Iron',
      'Pool',
      'Hot tub',
      'Free parking',
      'EV charger',
      'Crib',
      'King bed',
      'Gym',
      'BBQ grill',
      'Breakfast',
      'Indoor fireplace',
      'Smoking allowed',
      'Beachfront',
      'Waterfront',
      'Ski-in/Ski-out'
    ]
  }],
  images: [{
    url: {
      type: String,
      required: [true, 'Image URL is required']
    },
    publicId: {
      type: String,
      required: [true, 'Public ID is required']
    },
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  rules: {
    checkIn: String,
    checkOut: String,
    smokingAllowed: {
      type: Boolean,
      default: false
    },
    petsAllowed: {
      type: Boolean,
      default: false
    },
    partiesAllowed: {
      type: Boolean,
      default: false
    },
    additionalRules: String
  },
  safetyFeatures: [{
    type: String,
    enum: [
      'Smoke alarm',
      'Carbon monoxide alarm',
      'First aid kit',
      'Fire extinguisher',
      'Lock on bedroom door'
    ]
  }],
  availability: {
    type: [{
      date: Date,
      isAvailable: Boolean,
      price: Number
    }],
    default: []
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    },
    cleanliness: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    location: { type: Number, default: 0 },
    checkIn: { type: Number, default: 0 },
    value: { type: Number, default: 0 }
  },
  reviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  }],
  bookings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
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
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for calculating total price
listingSchema.virtual('totalPrice').get(function() {
  return this.price.perNight + this.price.cleaningFee + this.price.serviceFee;
});

// Virtual for review count
listingSchema.virtual('reviewCount').get(function() {
  return this.reviews ? this.reviews.length : 0;
});

// Update timestamp before saving
listingSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to check availability for dates
listingSchema.methods.isAvailableForDates = function(checkIn, checkOut) {
  // Implementation would check the availability array
  // For now, return true if listing is published
  return this.isPublished;
};

// Method to calculate total price for stay
listingSchema.methods.calculateTotalPrice = function(nights) {
  const subtotal = this.price.perNight * nights;
  const cleaningFee = this.price.cleaningFee;
  const serviceFee = Math.round(subtotal * 0.14); // 14% service fee
  
  return {
    subtotal,
    cleaningFee,
    serviceFee,
    total: subtotal + cleaningFee + serviceFee
  };
};

// Static method to search listings
listingSchema.statics.search = async function(filters) {
  const query = { isPublished: true };
  
  if (filters.location) {
    query.$or = [
      { 'location.city': { $regex: filters.location, $options: 'i' } },
      { 'location.country': { $regex: filters.location, $options: 'i' } }
    ];
  }
  
  if (filters.category) {
    query.category = filters.category;
  }
  
  if (filters.minPrice || filters.maxPrice) {
    query['price.perNight'] = {};
    if (filters.minPrice) query['price.perNight'].$gte = Number(filters.minPrice);
    if (filters.maxPrice) query['price.perNight'].$lte = Number(filters.maxPrice);
  }
  
  if (filters.guests) {
    query['capacity.maxGuests'] = { $gte: Number(filters.guests) };
  }
  
  if (filters.amenities && filters.amenities.length > 0) {
    query.amenities = { $all: filters.amenities };
  }
  
  const sortOption = {};
  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'price-low':
        sortOption['price.perNight'] = 1;
        break;
      case 'price-high':
        sortOption['price.perNight'] = -1;
        break;
      case 'rating':
        sortOption['rating.average'] = -1;
        break;
      default:
        sortOption.createdAt = -1;
    }
  }
  
  const page = Number(filters.page) || 1;
  const limit = Number(filters.limit) || 20;
  const skip = (page - 1) * limit;
  
  const [listings, total] = await Promise.all([
    this.find(query)
      .populate('host', 'firstName lastName avatar')
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(query)
  ]);
  
  return {
    listings,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
      limit
    }
  };
};

// Indexes for faster queries
listingSchema.index({ 'location.city': 1, 'location.country': 1 });
listingSchema.index({ category: 1 });
listingSchema.index({ 'price.perNight': 1 });
listingSchema.index({ 'rating.average': -1 });
listingSchema.index({ isPublished: 1, createdAt: -1 });
listingSchema.index({ amenities: 1 });

module.exports = mongoose.model('Listing', listingSchema);
