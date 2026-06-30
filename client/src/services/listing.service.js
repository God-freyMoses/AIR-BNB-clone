import api from './api';

const listingService = {
  // Get all listings with filters
  getListings: async (filters = {}) => {
    const params = new URLSearchParams();
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    return await api.get(`/listings?${params.toString()}`);
  },

  // Get featured listings
  getFeaturedListings: async () => {
    return await api.get('/listings/featured');
  },

  // Get all categories
  getCategories: async () => {
    return await api.get('/listings/categories');
  },

  // Get single listing by ID
  getListing: async (id) => {
    return await api.get(`/listings/${id}`);
  },

  // Create new listing (host only)
  createListing: async (listingData) => {
    return await api.post('/listings', listingData);
  },

  // Update listing (host only)
  updateListing: async (id, listingData) => {
    return await api.put(`/listings/${id}`, listingData);
  },

  // Delete listing (host only)
  deleteListing: async (id) => {
    return await api.delete(`/listings/${id}`);
  },

  // Publish/Unpublish listing (host only)
  togglePublishStatus: async (id, isPublished) => {
    return await api.put(`/listings/${id}/publish`, { isPublished });
  },
};

export default listingService;
