/**
 * FoodRun — API Configuration
 * 
 * Simple centralized configuration for connecting the frontend to the backend REST API.
 */

const STORAGE_KEY = 'foodrun_api_url';
const DEFAULT_URL = 'http://localhost:5000/api';

function getApiUrl() {
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_URL;
  } catch {
    return DEFAULT_URL;
  }
}

export const APP_CONFIG = {
  API_BASE_URL: getApiUrl(),

  endpoints: {
    // Auth
    login: '/auth/login',
    register: '/auth/register',
    me: '/auth/me',
    logout: '/auth/logout',

    // Core catalog & features
    categories: '/categories',
    restaurants: '/restaurants',
    foods: '/foods',
    orders: '/orders',
    addresses: '/addresses',
    notifications: '/notifications',
    users: '/users',
    dashboardStats: '/admin/dashboard-stats'
  },

  setApiUrl(url) {
    if (url) {
      this.API_BASE_URL = url.trim().replace(/\/$/, '');
      try {
        localStorage.setItem(STORAGE_KEY, this.API_BASE_URL);
      } catch {}
    }
  }
};
