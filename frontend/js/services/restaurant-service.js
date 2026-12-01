/**
 * FoodRun — Partner Restaurants Service
 *
 * Connects frontend pages to /api/restaurants endpoints.
 */

import { apiClient } from './api-client.js';

class RestaurantService {
  /**
   * Get restaurants with optional backend filters (search, cuisine, minRating, featuredOnly, isOpenOnly)
   */
  async getAll(filters = {}) {
    const query = { pageSize: filters.pageSize || 100 };
    if (filters.search) query.search = filters.search;
    if (filters.cuisine && filters.cuisine !== 'all') query.cuisine = filters.cuisine;
    if (filters.minRating) query.minRating = filters.minRating;
    if (filters.featuredOnly) query.featuredOnly = true;
    if (filters.isOpenOnly) query.isOpenOnly = true;

    try {
      const data = await apiClient.get('/restaurants', query);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.warn('[RestaurantService] Failed to load restaurants:', error.message);
      return [];
    }
  }

  /**
   * Get single restaurant (including its foods) by integer ID or slug
   */
  async getById(id) {
    if (!id) return null;
    try {
      return await apiClient.get(`/restaurants/${id}`);
    } catch (error) {
      console.warn(`[RestaurantService] Failed to load restaurant "${id}":`, error.message);
      return null;
    }
  }

  getFeatured() {
    return this.getAll({ featuredOnly: true });
  }

  search(search) {
    return this.getAll(search ? { search } : {});
  }

  create(restaurantData) {
    return apiClient.post('/restaurants', restaurantData);
  }

  update(id, restaurantData) {
    return apiClient.put(`/restaurants/${id}`, restaurantData);
  }

  delete(id) {
    return apiClient.delete(`/restaurants/${id}`);
  }
}

export const restaurantService = new RestaurantService();
