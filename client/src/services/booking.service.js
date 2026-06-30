import api from './api';

const bookingService = {
  // Get user's bookings (as guest)
  getMyBookings: async (filters = {}) => {
    const params = new URLSearchParams();
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        params.append(key, filters[key]);
      }
    });
    
    return await api.get(`/bookings?${params.toString()}`);
  },

  // Get bookings for host's listings
  getHostBookings: async (filters = {}) => {
    const params = new URLSearchParams();
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        params.append(key, filters[key]);
      }
    });
    
    return await api.get(`/bookings/host?${params.toString()}`);
  },

  // Get single booking by ID
  getBooking: async (id) => {
    return await api.get(`/bookings/${id}`);
  },

  // Create new booking
  createBooking: async (bookingData) => {
    return await api.post('/bookings', bookingData);
  },

  // Cancel booking
  cancelBooking: async (id, reason) => {
    return await api.put(`/bookings/${id}/cancel`, { reason });
  },

  // Calculate booking price (client-side calculation)
  calculatePrice: (pricePerNight, nights, cleaningFee = 0, serviceFeePercentage = 0.14, taxPercentage = 0.10) => {
    const subtotal = pricePerNight * nights;
    const serviceFee = Math.round(subtotal * serviceFeePercentage);
    const taxes = Math.round((subtotal + cleaningFee + serviceFee) * taxPercentage);
    const total = subtotal + cleaningFee + serviceFee + taxes;

    return {
      subtotal,
      cleaningFee,
      serviceFee,
      taxes,
      total,
      breakdown: {
        nightlyRate: pricePerNight,
        nights,
      },
    };
  },

  // Check if dates are available (mock function - in real app, this would check backend)
  checkAvailability: async (listingId, checkIn, checkOut) => {
    // This would typically call the backend to check availability
    // For now, return true as a placeholder
    return { available: true };
  },
};

export default bookingService;
