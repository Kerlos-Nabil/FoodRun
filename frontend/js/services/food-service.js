/**
 * FoodRun — Food & Dishes Service
 *
 * Connects frontend pages to /api/foods endpoints.
 */

import { apiClient } from './api-client.js';

class FoodService {
  /**
   * Get dishes with optional backend filters
   */
  async getAll(filters = {}) {
    const query = { pageSize: filters.pageSize || 100 };
    if (filters.categoryId && filters.categoryId !== 'all') query.categoryId = filters.categoryId;
    if (filters.restaurantId) query.restaurantId = filters.restaurantId;
    if (filters.search) query.search = filters.search;
    if (filters.popularOnly) query.popularOnly = true;
    if (filters.availableOnly) query.availableOnly = true;
    if (filters.dietary) query.dietary = filters.dietary;
    if (filters.minPrice != null) query.minPrice = filters.minPrice;
    if (filters.maxPrice != null) query.maxPrice = filters.maxPrice;

    try {
      const data = await apiClient.get('/foods', query);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.warn('[FoodService] Failed to load foods:', error.message);
      return [];
    }
  }

  /**
   * Get single dish by integer ID or slug
   */
  async getById(id) {
    if (!id) return null;
    try {
      return await apiClient.get(`/foods/${id}`);
    } catch (error) {
      console.warn(`[FoodService] Failed to load food "${id}":`, error.message);
      return null;
    }
  }

  getByRestaurant(restaurantId) {
    return this.getAll({ restaurantId });
  }

  getByCategory(categoryId) {
    return this.getAll({ categoryId });
  }

  search(search) {
    return this.getAll(search ? { search } : {});
  }

  create(dishData) {
    return apiClient.post('/foods', dishData);
  }

  update(id, dishData) {
    return apiClient.put(`/foods/${id}`, dishData);
  }

  delete(id) {
    return apiClient.delete(`/foods/${id}`);
  }
}

export const foodService = new FoodService();
