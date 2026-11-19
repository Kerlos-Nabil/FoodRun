/**
 * FoodRun — REST API Configuration
 * 
 * Provides centralized configuration for connecting the FoodRun frontend
 * to the backend REST API server.
 */

const STORAGE_API_KEY = 'foodrun_api_url';
const DEFAULT_API_URL = 'http://localhost:5000/api';

/**
 * Retrieve active API Base URL from localStorage or fallback to default
 */
function getInitialApiUrl() {
  try {
    return localStorage.getItem(STORAGE_API_KEY) || DEFAULT_API_URL;
  } catch (e) {
    return DEFAULT_API_URL;
  }
}

export const APP_CONFIG = {
  // Always operating in connected API mode
  MODE: 'api',

  // Base URL for the REST API
  API_BASE_URL: getInitialApiUrl(),

  // REST API Endpoints
  endpoints: {
    // Authentication
    login: '/auth/login',
    register: '/auth/register',
    me: '/auth/me',
    logout: '/auth/logout',

    // Foods & Catalog
    foods: '/foods',
    foodById: (id) => `/foods/${id}`,

    // Categories
    categories: '/categories',
    categoryById: (id) => `/categories/${id}`,

    // Restaurants
    restaurants: '/restaurants',
    restaurantById: (id) => `/restaurants/${id}`,

    // Orders & Fulfillment
    orders: '/orders',
    orderById: (id) => `/orders/${id}`,
    orderStatus: (id) => `/orders/${id}/status`,

    // Users & Profiles
    users: '/users',
    userById: (id) => `/users/${id}`,

    // Delivery Addresses
    addresses: '/addresses',
    addressById: (id) => `/addresses/${id}`,

    // Customer Reviews
    reviews: '/reviews',

    // Notifications
    notifications: '/notifications',
    notificationRead: (id) => `/notifications/${id}/read`,

    // Admin Dashboard KPI
    dashboardStats: '/admin/dashboard-stats'
  },

  // Resource-to-endpoint shorthand mapping for generic requests
  restEndpoints: {
    foods: '/foods',
    restaurants: '/restaurants',
    categories: '/categories',
    users: '/users',
    orders: '/orders',
    addresses: '/addresses',
    reviews: '/reviews',
    notifications: '/notifications',
    dashboardStats: '/admin/dashboard-stats'
  },

  // Backward compatibility getters
  get dataSource() {
    return 'rest';
  },

  get apiBaseUrl() {
    return this.API_BASE_URL;
  },
  set apiBaseUrl(val) {
    this.setApiUrl(val);
  },

  isDemo() {
    return false;
  },

  isApi() {
    return true;
  },

  /**
   * Set API Base URL and persist to localStorage
   * @param {string} url
   */
  setApiUrl(url) {
    if (url) {
      this.API_BASE_URL = url.trim().replace(/\/$/, '');
      try {
        localStorage.setItem(STORAGE_API_KEY, this.API_BASE_URL);
      } catch (e) {}
    }
  }
};

export const apiConfig = APP_CONFIG;

// Global exposure for debugging in browser console
if (typeof window !== 'undefined') {
  window.APP_CONFIG = APP_CONFIG;
  window.FoodRunConfig = APP_CONFIG;
  window.FoodRunApiConfig = APP_CONFIG;
  window.apiConfig = APP_CONFIG;
}
