/**
 * FoodRun — Food & Dishes Service
 * 
 * Purpose: Manages culinary catalog communication (menu items, pricing, availability)
 * via the backend REST API.
 */

import { apiClient } from './api-client.js';

class FoodService {
  /**
   * READ: Get all dishes with optional filtering (Category, Restaurant, Search Query, etc.)
   * Endpoint: GET /foods
   * @param {Object} filters - Filter criteria
   * @returns {Promise<Array>}
   */
  async getAll(filters = {}) {
    const response = await apiClient.get('/foods', filters);
    const list = Array.isArray(response) ? response : (response?.items || response?.data || []);
    return Array.isArray(list) ? list : [];
  }

  /**
   * READ: Find a single dish by its unique ID
   * Endpoint: GET /foods/:id
   * @param {string|number} id - Dish ID
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    if (!id) return null;
    try {
      const response = await apiClient.get(`/foods/${id}`);
      return response?.data || response || null;
    } catch (error) {
      console.warn(`[FoodService] Failed to load dish with ID "${id}":`, error.message);
      return null;
    }
  }

  /**
   * READ: Get dishes belonging to a specific restaurant
   * @param {string|number} restaurantId
   */
  async getByRestaurant(restaurantId) {
    return this.getAll({ restaurantId });
  }

  /**
   * READ: Get dishes belonging to a specific category
   * @param {string|number} categoryId
   */
  async getByCategory(categoryId) {
    return this.getAll({ categoryId });
  }

  /**
   * READ: Search dishes by keyword
   * @param {string} query
   */
  async search(query) {
    return this.getAll({ query });
  }

  /**
   * CREATE: Adds a new dish to the catalog (Admin action)
   * Endpoint: POST /foods
   * @param {Object} dishData - Form input data for new dish
   */
  async create(dishData) {
    return await apiClient.post('/foods', dishData);
  }

  /**
   * UPDATE: Updates properties of an existing dish (Admin action)
   * Endpoint: PUT /foods/:id
   * @param {string|number} id - Dish ID to update
   * @param {Object} dishData - Updated properties
   */
  async update(id, dishData) {
    return await apiClient.put(`/foods/${id}`, dishData);
  }

  /**
   * DELETE: Removes a dish from the catalog (Admin action)
   * Endpoint: DELETE /foods/:id
   * @param {string|number} id - Dish ID to delete
   */
  async delete(id) {
    return await apiClient.delete(`/foods/${id}`);
  }
}

// Export single shared instance (Singleton Pattern)
export const foodService = new FoodService();
