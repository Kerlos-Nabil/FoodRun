/**
 * FoodRun — Food Categories Service
 * 
 * Purpose: Manages category taxonomy communication via the backend REST API.
 */

import { apiClient } from './api-client.js';

class CategoryService {
  /**
   * READ: Returns all food categories
   * Endpoint: GET /categories
   * @returns {Promise<Array>}
   */
  async getAll() {
    const response = await apiClient.get('/categories');
    const list = Array.isArray(response) ? response : (response?.data || []);
    return Array.isArray(list) ? list : [];
  }

  /**
   * READ: Find a category by ID or slug
   * Endpoint: GET /categories/:id
   * @param {string|number} id
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    if (!id) return null;
    try {
      const response = await apiClient.get(`/categories/${id}`);
      return response?.data || response || null;
    } catch (error) {
      console.warn(`[CategoryService] Failed to load category with ID "${id}":`, error.message);
      return null;
    }
  }

  /**
   * CREATE: Adds a new category (Admin action)
   * Endpoint: POST /categories
   * @param {Object} categoryData
   */
  async create(categoryData) {
    return await apiClient.post('/categories', categoryData);
  }

  /**
   * UPDATE: Updates an existing category (Admin action)
   * Endpoint: PUT /categories/:id
   * @param {string|number} id
   * @param {Object} categoryData
   */
  async update(id, categoryData) {
    return await apiClient.put(`/categories/${id}`, categoryData);
  }

  /**
   * DELETE: Deletes a category from catalog (Admin action)
   * Endpoint: DELETE /categories/:id
   * @param {string|number} id
   */
  async delete(id) {
    return await apiClient.delete(`/categories/${id}`);
  }
}

// Export single shared instance (Singleton Pattern)
export const categoryService = new CategoryService();
