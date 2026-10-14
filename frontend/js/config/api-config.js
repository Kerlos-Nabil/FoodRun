/**
 * FoodRun — API & Data Source Configuration
 * Configures switching between Mock JSON data and a future REST API backend.
 */

export const apiConfig = {
  // Current data mode: 'mock' uses local JSON files via fetch(); 'rest' uses future backend API
  dataSource: 'mock',

  // Future REST API base URL
  apiBaseUrl: 'http://localhost:5000/api',

  // Relative paths to mock JSON data files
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

  // Future REST endpoints mappings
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
  }
};
