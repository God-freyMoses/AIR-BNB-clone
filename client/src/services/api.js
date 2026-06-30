import axios from 'axios';

// API Configuration

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle common errors
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const { response } = error;
    
    if (response) {
      // Handle 401 Unauthorized - clear token and redirect to login
      if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
        return Promise.reject(new Error('Session expired. Please login again.'));
      }
      
      // Handle 403 Forbidden
      if (response.status === 403) {
        return Promise.reject(new Error('You do not have permission to perform this action.'));
      }
      
      // Handle 404 Not Found
      if (response.status === 404) {
        return Promise.reject(new Error('Resource not found.'));
      }
      
      // Handle validation errors (422)
      if (response.status === 422) {
        const message = response.data?.errors?.map(e => e.msg).join(', ') || 'Validation failed';
        return Promise.reject(new Error(message));
      }
      
      // Handle other errors with message from server
      const message = response.data?.message || `Error ${response.status}: ${response.statusText}`;
      return Promise.reject(new Error(message));
    }
    
    // Network errors or timeout
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Request timeout. Please try again.'));
    }
    
    if (!navigator.onLine) {
      return Promise.reject(new Error('You are offline. Please check your internet connection.'));
    }
    
    return Promise.reject(new Error('Network error. Please try again.'));
  }
);

export default api;
