/**
 * FoodRun — Central Application Configuration
 * 
 * Provides centralized configuration for the FoodRun platform supporting two primary modes:
 * - 'demo': Uses read-only static JSON mock data and temporary browser storage (localStorage)
 * - 'api': Uses the future PHP REST API backend
 * 
 * In demo mode (default for static hosting & presentation), all customer and admin pages
 * function without requiring a PHP server or database.
 */

const STORAGE_MODE_KEY = 'foodrun_app_mode';
const STORAGE_API_KEY = 'foodrun_api_url';

/**
 * Retrieve active application mode from localStorage or fallback to 'demo'
 */
function getInitialMode() {
  try {
    const saved = localStorage.getItem(STORAGE_MODE_KEY);
    return saved === 'api' ? 'api' : 'demo';
  } catch (e) {
    return 'demo';
  }
}

/**
 * Retrieve active API Base URL from localStorage or fallback to default
 */
function getInitialApiUrl() {
  try {
    return localStorage.getItem(STORAGE_API_KEY) || 'http://localhost/foodrun-api/api';
  } catch (e) {
    return 'http://localhost/foodrun-api/api';
  }
}

export const APP_CONFIG = {
  // Mode: 'demo' (mock JSON + localStorage) or 'api' (PHP REST API)
  MODE: getInitialMode(),

  // Base URL for the future PHP REST API
  API_BASE_URL: getInitialApiUrl(),

  // Read-only relative paths to seed JSON mock datasets
  mockEndpoints: {
    foods: 'data/foods.json',
    restaurants: 'data/restaurants.json',
    categories: 'data/categories.json',
    users: 'data/users.json',
    orders: 'data/orders.json',
    addresses: 'data/addresses.json',
    reviews: 'data/reviews.json',
    notifications: 'data/notifications.json',
    dashboardStats: 'data/dashboard-stats.json'
  },

  // Future PHP REST API endpoints mapping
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

  // Backward-compatibility getters/setters for apiConfig references
  get dataSource() {
    return this.MODE === 'demo' ? 'mock' : 'rest';
  },
  set dataSource(val) {
    this.MODE = (val === 'rest' || val === 'api') ? 'api' : 'demo';
    try {
      localStorage.setItem(STORAGE_MODE_KEY, this.MODE);
    } catch (e) {}
  },

  get apiBaseUrl() {
    return this.API_BASE_URL;
  },
  set apiBaseUrl(val) {
    this.API_BASE_URL = val;
    try {
      localStorage.setItem(STORAGE_API_KEY, val);
    } catch (e) {}
  },

  /**
   * Check if current runtime is in demo mode
   */
  isDemo() {
    return this.MODE === 'demo';
  },

  /**
   * Check if current runtime is in API mode
   */
  isApi() {
    return this.MODE === 'api';
  },

  /**
   * Switch application mode between 'demo' and 'api'
   * @param {'demo'|'api'} mode
   */
  setMode(mode) {
    this.MODE = mode === 'api' ? 'api' : 'demo';
    try {
      localStorage.setItem(STORAGE_MODE_KEY, this.MODE);
    } catch (e) {}
    window.dispatchEvent(new CustomEvent('foodrun:mode-changed', {
      detail: { mode: this.MODE }
    }));
  },

  /**
   * Update the PHP API Base URL
   * @param {string} url
   */
  setApiUrl(url) {
    if (url) {
      this.API_BASE_URL = url.trim().replace(/\/$/, '');
      try {
        localStorage.setItem(STORAGE_API_KEY, this.API_BASE_URL);
      } catch (e) {}
    }
  },

  /**
   * Reset all demo localStorage state back to default seed data
   */
  resetDemoData() {
    try {
      const keysToRemove = [
        'foodrun_products', 'demo_products',
        'foodrun_orders', 'demo_orders',
        'foodrun_restaurants', 'demo_restaurants',
        'foodrun_categories', 'demo_categories',
        'foodrun_cart', 'foodrun_cart_items',
        'foodrun_wishlist', 'read_notifications',
        'foodrun_settings'
      ];
      Object.keys(localStorage).forEach(key => {
        if (keysToRemove.includes(key) || key.startsWith('foodrun_user_addresses_') || key.startsWith('foodrun_user_profile_')) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (e) {
      console.warn('[APP_CONFIG] Reset demo data error:', e);
      return false;
    }
  }
};

// Expose on global window object for convenience and console debugging
if (typeof window !== 'undefined') {
  window.APP_CONFIG = APP_CONFIG;
  window.FoodRunConfig = APP_CONFIG;
  window.FoodRunApiConfig = APP_CONFIG;
}
