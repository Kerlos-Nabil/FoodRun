/**
 * FoodRun — Partner Restaurants & Kitchens Service
 * 
 * Purpose: Manages restaurant partner catalog communication
 * via the backend REST API.
 */

import { apiClient } from './api-client.js';

class RestaurantService {
  /**
   * READ: Returns all restaurants matching optional filter criteria
   * Endpoint: GET /restaurants
   * @param {Object} filters - Search and filter parameters
   * @returns {Promise<Array>}
   */
  async getAll(filters = {}) {
    const response = await apiClient.get('/restaurants', filters);
    const list = Array.isArray(response) ? response : (response?.items || response?.data || []);
    return Array.isArray(list) ? list : [];
  }

  /**
   * READ: Find a single restaurant by ID or slug
   * Endpoint: GET /restaurants/:id
   * @param {string|number} id - Restaurant ID or URL slug
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    if (!id) return null;
    try {
      const response = await apiClient.get(`/restaurants/${id}`);
      return response?.data || response || null;
    } catch (error) {
      console.warn(`[RestaurantService] Failed to load restaurant with ID "${id}":`, error.message);
      return null;
    }
  }

  /**
   * READ: Get list of featured partner restaurants
   */
  async getFeatured() {
    return this.getAll({ featured: true });
  }

  /**
   * READ: Search restaurants by query keyword
   * @param {string} query
   */
  async search(query) {
    return this.getAll({ query });
  }

  /**
   * CREATE: Onboards a new partner restaurant (Admin action)
   * Endpoint: POST /restaurants
   * @param {Object} restaurantData
   */
  async create(restaurantData) {
    return await apiClient.post('/restaurants', restaurantData);
  }

  /**
   * UPDATE: Updates details of an existing kitchen (Admin action)
   * Endpoint: PUT /restaurants/:id
   * @param {string|number} id
   * @param {Object} restaurantData
   */
  async update(id, restaurantData) {
    return await apiClient.put(`/restaurants/${id}`, restaurantData);
  }

  /**
   * DELETE: Removes a restaurant from platform (Admin action)
   * Endpoint: DELETE /restaurants/:id
   * @param {string|number} id
   */
  async delete(id) {
    return await apiClient.delete(`/restaurants/${id}`);
  }
}

// Export single shared instance (Singleton Pattern)
export const restaurantService = new RestaurantService();
