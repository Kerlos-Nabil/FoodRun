/**
 * FoodRun — Partner Restaurants & Kitchens Service
 * 
 * Purpose: Manages partner kitchens, operating hours, cuisine classifications, and ratings.
 * Data Storage: Saves kitchen catalog modifications in localStorage for live demonstration.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class RestaurantService {
  constructor() {
    this.storageKey = 'foodrun_restaurants';
  }

  /**
   * Helper: Reads local restaurant modifications
   */
  _getRestaurantStorageData() {
    const defaultData = { added: [], updated: {}, deleted: [] };
    return storage.get(this.storageKey, null) || storage.get('demo_restaurants', defaultData);
  }

  /**
   * Helper: Saves local restaurant modifications into browser storage
   */
  _saveRestaurantStorageData(data) {
    storage.set(this.storageKey, data);
    storage.remove('demo_restaurants');
  }

  /**
   * Internal Helper: Combines base JSON restaurants with local edits
   * @returns {Promise<Array>} Complete list of active restaurants
   */
  async _getMergedRestaurantList() {
    const baseRestaurants = await apiClient.request('restaurants');
    const mutations = this._getRestaurantStorageData();

    // Filter out deleted kitchens
    let activeRestaurants = baseRestaurants.filter(r => !mutations.deleted.includes(r.id));

    // Apply updates
    activeRestaurants = activeRestaurants.map(r => {
      if (mutations.updated[r.id]) {
        return { ...r, ...mutations.updated[r.id] };
      }
      return r;
    });

    // Prepend newly added kitchens
    if (Array.isArray(mutations.added) && mutations.added.length > 0) {
      activeRestaurants = [...mutations.added, ...activeRestaurants];
    }

    return activeRestaurants;
  }

  /**
   * READ: Returns all restaurants matching optional criteria (Cuisine, Free Delivery, Rating, Search)
   * @param {Object} filters - Search and filter parameters
   * @returns {Promise<Array>}
   */
  async getAll(filters = {}) {
    let restaurants = await this._getMergedRestaurantList();

    // Filter by Cuisine
    if (filters.cuisine && filters.cuisine !== 'all') {
      const selectedCuisine = filters.cuisine.toLowerCase();
      restaurants = restaurants.filter(r => r.cuisine.toLowerCase().includes(selectedCuisine));
    }

    // Filter for Free Delivery
    if (filters.freeDelivery) {
      restaurants = restaurants.filter(r => r.deliveryFee === 0);
    }

    // Filter by Minimum Rating (e.g. 4.5+)
    if (filters.minRating) {
      restaurants = restaurants.filter(r => r.rating >= filters.minRating);
    }

    // Filter by Maximum Delivery Time
    if (filters.maxDeliveryTime) {
      restaurants = restaurants.filter(r => r.deliveryTime <= filters.maxDeliveryTime);
    }

    // Search query keyword filter
    if (filters.query) {
      const searchKeyword = filters.query.toLowerCase().trim();
      restaurants = restaurants.filter(r =>
        r.name.toLowerCase().includes(searchKeyword) ||
        r.cuisine.toLowerCase().includes(searchKeyword) ||
        r.description.toLowerCase().includes(searchKeyword)
      );
    }

    // Sorting
    if (filters.sortBy) {
      if (filters.sortBy === 'rating') {
        restaurants.sort((a, b) => b.rating - a.rating);
      } else if (filters.sortBy === 'fastest') {
        restaurants.sort((a, b) => a.deliveryTime - b.deliveryTime);
      } else if (filters.sortBy === 'fee') {
        restaurants.sort((a, b) => a.deliveryFee - b.deliveryFee);
      }
    }

    return restaurants;
  }

  /**
   * READ: Find a single restaurant by ID or slug
   * @param {string} id - Restaurant ID or URL slug
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    const restaurants = await this._getMergedRestaurantList();
    return restaurants.find(r => r.id === id || r.slug === id) || null;
  }

  /**
   * READ: Get list of featured partner restaurants
   */
  async getFeatured() {
    const restaurants = await this._getMergedRestaurantList();
    return restaurants.filter(r => r.featured);
  }

  async search(query) {
    return this.getAll({ query });
  }

  /**
   * CREATE: Onboards a new partner restaurant (Admin action)
   */
  async create(restaurantData) {
    const mutations = this._getRestaurantStorageData();
    const newId = `rest-custom-${Date.now()}`;
    const newRestaurant = {
      id: newId,
      rating: 5.0,
      reviewCount: 1,
      isOpen: true,
      ...restaurantData
    };

    mutations.added.unshift(newRestaurant);
    this._saveRestaurantStorageData(mutations);
    return newRestaurant;
  }

  /**
   * UPDATE: Updates details of an existing kitchen (Admin action)
   */
  async update(id, restaurantData) {
    const mutations = this._getRestaurantStorageData();
    const localIndex = mutations.added.findIndex(r => r.id === id);

    if (localIndex !== -1) {
      mutations.added[localIndex] = { ...mutations.added[localIndex], ...restaurantData };
    } else {
      mutations.updated[id] = { ...(mutations.updated[id] || {}), ...restaurantData };
    }

    this._saveRestaurantStorageData(mutations);
    return this.getById(id);
  }

  /**
   * DELETE: Removes a restaurant from platform (Admin action)
   */
  async delete(id) {
    const mutations = this._getRestaurantStorageData();
    mutations.added = mutations.added.filter(r => r.id !== id);

    if (!mutations.deleted.includes(id)) {
      mutations.deleted.push(id);
    }

    delete mutations.updated[id];
    this._saveRestaurantStorageData(mutations);
    return true;
  }
}

// Export a single shared instance (Singleton Pattern)
export const restaurantService = new RestaurantService();
