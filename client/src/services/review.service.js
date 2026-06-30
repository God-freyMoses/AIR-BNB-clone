import api from './api';

const reviewService = {
  // Get reviews for a listing
  getListingReviews: async (listingId, options = {}) => {
    const { page = 1, limit = 10, sortBy = 'newest' } = options;
    
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    params.append('sortBy', sortBy);
    
    return await api.get(`/reviews/listing/${listingId}?${params.toString()}`);
  },

  // Get reviews written by current user
  getMyReviews: async (options = {}) => {
    const { page = 1, limit = 10 } = options;
    
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    
    return await api.get(`/reviews/my-reviews?${params.toString()}`);
  },

  // Create new review
  createReview: async (reviewData) => {
    return await api.post('/reviews', reviewData);
  },

  // Host responds to a review
  respondToReview: async (reviewId, comment) => {
    return await api.put(`/reviews/${reviewId}/host-response`, { comment });
  },

  // Check if user can review a booking
  canReviewBooking: async (bookingId) => {
    try {
      // Check if review already exists for this booking
      const response = await api.get(`/reviews/check-booking/${bookingId}`);
      return response.data;
    } catch (error) {
      // If endpoint doesn't exist, return a default response
      return { canReview: true, hasReviewed: false };
    }
  },

  // Calculate review statistics
  calculateStats: (reviews) => {
    if (!reviews || reviews.length === 0) {
      return {
        average: 0,
        total: 0,
        breakdown: {
          5: 0,
          4: 0,
          3: 0,
          2: 0,
          1: 0,
        },
      };
    }

    const total = reviews.length;
    const sum = reviews.reduce((acc, review) => acc + review.rating.overall, 0);
    const average = sum / total;

    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((review) => {
      const rating = Math.floor(review.rating.overall);
      if (breakdown[rating] !== undefined) {
        breakdown[rating]++;
      }
    });

    return {
      average,
      total,
      breakdown,
    };
  },
};

export default reviewService;
