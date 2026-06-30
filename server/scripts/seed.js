require('dotenv').config();
const mongoose = require('mongoose');

const User = require('../models/User');
const Listing = require('../models/Listing');

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/airbnb-clone';
const demoHostEmail = 'demo.host@airbnbclone.local';

const demoListings = [
  {
    title: 'Modern Beachfront Escape with Ocean Views',
    description:
      'Wake up to the sound of the waves in this bright beachfront stay with a private deck, fast wifi, and a short walk to cafes and the boardwalk.',
    category: 'Beachfront',
    propertyType: 'Entire place',
    location: {
      address: '120 Ocean Drive',
      city: 'Malibu',
      state: 'CA',
      country: 'United States',
      zipCode: '90265',
      coordinates: { lat: 34.0259, lng: -118.7798 },
    },
    price: {
      perNight: 325,
      cleaningFee: 65,
      serviceFee: 0,
      currency: 'USD',
    },
    capacity: {
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
    },
    amenities: ['Wifi', 'Kitchen', 'Air conditioning', 'TV', 'Beachfront', 'Free parking'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-malibu-1',
        caption: 'Exterior view',
        isPrimary: true,
      },
      {
        url: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-malibu-2',
        caption: 'Living room',
        isPrimary: false,
      },
      {
        url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-malibu-3',
        caption: 'Bedroom',
        isPrimary: false,
      },
      {
        url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-malibu-4',
        caption: 'Deck view',
        isPrimary: false,
      },
    ],
    rules: {
      checkIn: '3:00 PM',
      checkOut: '11:00 AM',
      smokingAllowed: false,
      petsAllowed: false,
      partiesAllowed: false,
    },
    safetyFeatures: ['Smoke alarm', 'First aid kit', 'Fire extinguisher'],
    isPublished: true,
    isFeatured: true,
    rating: {
      average: 4.92,
      count: 48,
      cleanliness: 4.9,
      accuracy: 4.9,
      communication: 5,
      location: 4.95,
      checkIn: 4.95,
      value: 4.8,
    },
  },
  {
    title: 'Cozy Mountain Cabin with Hot Tub',
    description:
      'A quiet cabin retreat surrounded by pine trees, perfect for weekend getaways with a fireplace, outdoor hot tub, and stunning valley views.',
    category: 'Cabins',
    propertyType: 'Entire place',
    location: {
      address: '88 Timber Ridge Lane',
      city: 'Aspen',
      state: 'CO',
      country: 'United States',
      zipCode: '81611',
      coordinates: { lat: 39.1911, lng: -106.8175 },
    },
    price: {
      perNight: 279,
      cleaningFee: 55,
      serviceFee: 0,
      currency: 'USD',
    },
    capacity: {
      maxGuests: 6,
      bedrooms: 3,
      beds: 4,
      bathrooms: 2,
    },
    amenities: ['Wifi', 'Kitchen', 'Heating', 'Hot tub', 'Indoor fireplace', 'Free parking'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-aspen-1',
        caption: 'Cabin exterior',
        isPrimary: true,
      },
      {
        url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-aspen-2',
        caption: 'Living room',
        isPrimary: false,
      },
      {
        url: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-aspen-3',
        caption: 'Kitchen',
        isPrimary: false,
      },
      {
        url: 'https://images.unsplash.com/photo-1502672023488-70e25813eb80?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-aspen-4',
        caption: 'Bedroom',
        isPrimary: false,
      },
    ],
    rules: {
      checkIn: '4:00 PM',
      checkOut: '10:00 AM',
      smokingAllowed: false,
      petsAllowed: true,
      partiesAllowed: false,
    },
    safetyFeatures: ['Smoke alarm', 'Carbon monoxide alarm', 'First aid kit'],
    isPublished: true,
    isFeatured: true,
    rating: {
      average: 4.87,
      count: 31,
      cleanliness: 4.8,
      accuracy: 4.9,
      communication: 4.95,
      location: 4.85,
      checkIn: 4.9,
      value: 4.75,
    },
  },
  {
    title: 'Design Loft in the Heart of the City',
    description:
      'A stylish loft with curated interiors, a dedicated workspace, and walkable access to restaurants, galleries, and nightlife.',
    category: 'Design',
    propertyType: 'Entire place',
    location: {
      address: '240 Market Street',
      city: 'Chicago',
      state: 'IL',
      country: 'United States',
      zipCode: '60601',
      coordinates: { lat: 41.8837, lng: -87.6233 },
    },
    price: {
      perNight: 210,
      cleaningFee: 45,
      serviceFee: 0,
      currency: 'USD',
    },
    capacity: {
      maxGuests: 3,
      bedrooms: 1,
      beds: 2,
      bathrooms: 1,
    },
    amenities: ['Wifi', 'Kitchen', 'Air conditioning', 'Dedicated workspace', 'TV', 'Washer'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-chicago-1',
        caption: 'Living area',
        isPrimary: true,
      },
      {
        url: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-chicago-2',
        caption: 'Kitchen',
        isPrimary: false,
      },
      {
        url: 'https://images.unsplash.com/photo-1502672023488-70e25813eb80?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-chicago-3',
        caption: 'Bedroom',
        isPrimary: false,
      },
      {
        url: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-chicago-4',
        caption: 'Dining area',
        isPrimary: false,
      },
    ],
    rules: {
      checkIn: '3:00 PM',
      checkOut: '11:00 AM',
      smokingAllowed: false,
      petsAllowed: false,
      partiesAllowed: false,
    },
    safetyFeatures: ['Smoke alarm', 'Carbon monoxide alarm'],
    isPublished: true,
    isFeatured: false,
    rating: {
      average: 4.78,
      count: 19,
      cleanliness: 4.8,
      accuracy: 4.7,
      communication: 4.9,
      location: 4.85,
      checkIn: 4.8,
      value: 4.7,
    },
  },
  {
    title: 'Lakefront Tiny Home with Sunset Deck',
    description:
      'A thoughtfully designed tiny home with panoramic lake views, outdoor dining, and easy kayak access for a peaceful, unplugged stay.',
    category: 'Lakefront',
    propertyType: 'Entire place',
    location: {
      address: '14 Willow Shore Road',
      city: 'Madison',
      state: 'WI',
      country: 'United States',
      zipCode: '53703',
      coordinates: { lat: 43.0731, lng: -89.4012 },
    },
    price: {
      perNight: 189,
      cleaningFee: 35,
      serviceFee: 0,
      currency: 'USD',
    },
    capacity: {
      maxGuests: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
    },
    amenities: ['Wifi', 'Kitchen', 'Heating', 'Waterfront', 'Free parking', 'BBQ grill'],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1448630360428-65456885c650?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-madison-1',
        caption: 'Exterior view',
        isPrimary: true,
      },
      {
        url: 'https://images.unsplash.com/photo-1502672023488-70e25813eb80?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-madison-2',
        caption: 'Sleeping loft',
        isPrimary: false,
      },
      {
        url: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-madison-3',
        caption: 'Kitchenette',
        isPrimary: false,
      },
      {
        url: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
        publicId: 'demo-madison-4',
        caption: 'Deck seating',
        isPrimary: false,
      },
    ],
    rules: {
      checkIn: '3:00 PM',
      checkOut: '11:00 AM',
      smokingAllowed: false,
      petsAllowed: true,
      partiesAllowed: false,
    },
    safetyFeatures: ['Smoke alarm', 'First aid kit', 'Fire extinguisher'],
    isPublished: true,
    isFeatured: true,
    rating: {
      average: 4.96,
      count: 64,
      cleanliness: 5,
      accuracy: 4.95,
      communication: 4.95,
      location: 5,
      checkIn: 5,
      value: 4.85,
    },
  },
];

async function seed() {
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  // Align MongoDB indexes with the current schema before inserting demo data.
  await Promise.all([User.syncIndexes(), Listing.syncIndexes()]);

  const existingHost = await User.findOne({ email: demoHostEmail }).select('+password');
  let host = existingHost;

  if (!host) {
    host = await User.create({
      firstName: 'Demo',
      lastName: 'Host',
      email: demoHostEmail,
      password: 'DemoHost123!',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
      role: 'host',
      isVerified: true,
      about: 'Seeded demo host for local development.',
      languages: ['English'],
      location: {
        city: 'San Francisco',
        country: 'United States',
      },
      work: 'Hospitality',
    });
  }

  await Listing.deleteMany({ host: host._id });

  const listingsToInsert = demoListings.map((listing) => ({
    ...listing,
    host: host._id,
  }));

  const insertedListings = await Listing.insertMany(listingsToInsert);

  console.log(`Connected to ${mongoUri}`);
  console.log(`Demo host ready: ${demoHostEmail}`);
  console.log(`Seeded ${insertedListings.length} listings`);
}

seed()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
