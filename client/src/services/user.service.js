import api from './api';

const userService = {
  // Get current user profile
  getCurrentUser: async () => {
    return await api.get('/users/me');
  },

  // Update current user profile
  updateProfile: async (profileData) => {
    return await api.put('/users/me', profileData);
  },

  // Update user avatar
  updateAvatar: async (avatarUrl) => {
    return await api.put('/users/me/avatar', { avatarUrl });
  },

  // Get user's wishlist
  getWishlist: async () => {
    return await api.get('/users/me/wishlist');
  },

  // Add listing to wishlist
  addToWishlist: async (listingId) => {
    return await api.post(`/users/me/wishlist/${listingId}`);
  },

  // Remove listing from wishlist
  removeFromWishlist: async (listingId) => {
    return await api.delete(`/users/me/wishlist/${listingId}`);
  },

  // Get public user profile by ID
  getUserProfile: async (userId) => {
    return await api.get(`/users/${userId}`);
  },

  // Toggle wishlist item (add if not present, remove if present)
  toggleWishlist: async (listingId, isCurrentlyInWishlist) => {
    if (isCurrentlyInWishlist) {
      return await userService.removeFromWishlist(listingId);
    } else {
      return await userService.addToWishlist(listingId);
    }
  },

  // Check if listing is in user's wishlist
  isInWishlist: async (listingId) => {
    try {
      const response = await userService.getWishlist();
      const wishlist = response.data || [];
      return wishlist.some(item => item._id === listingId || item.id === listingId);
    } catch (error) {
      console.error('Error checking wishlist:', error);
      return false;
    }
  },
};

export default userService;
