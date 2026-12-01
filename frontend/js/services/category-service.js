/**
 * FoodRun — Food Categories Service
 * 
 * Purpose: Manages category taxonomy communication via the backend REST API.
 */

import { apiClient } from './api-client.js';

/**
 * Normalizes a category object to guarantee consistent property naming across the UI.
 */
export function normalizeCategory(cat) {
  if (!cat || typeof cat !== 'object') return null;
  const image = cat.image || cat.imageUrl || '';
  return {
    ...cat,
    id: cat.id,
    name: cat.name || '',
    slug: cat.slug || '',
    description: cat.description || '',
    image: image,
    imageUrl: image,
    icon: cat.icon || '🍽️',
    count: typeof cat.count === 'number' ? cat.count : 0,
    displayOrder: typeof cat.displayOrder === 'number' ? cat.displayOrder : 0,
    isActive: cat.isActive !== undefined ? Boolean(cat.isActive) : true
  };
}

class CategoryService {
  /**
   * READ: Returns all food categories
   * Endpoint: GET /categories?activeOnly=false
   * @param {Object|boolean} [options={}] - Options object or boolean for activeOnly
   * @returns {Promise<Array>}
   */
  async getAll(options = {}) {
    const query = typeof options === 'boolean' ? { activeOnly: options } : options;
    try {
      const response = await apiClient.get('/categories', query);
      const list = Array.isArray(response) ? response : (response?.data || []);
      return Array.isArray(list) ? list.map(normalizeCategory) : [];
    } catch (error) {
      console.warn('[CategoryService] Failed to load categories:', error.message);
      return [];
    }
  }

  /**
   * READ: Find a category by ID or slug
   * Endpoint: GET /categories/:id
   * @param {string|number} id - Integer ID or slug string
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    if (!id) return null;
    try {
      const response = await apiClient.get(`/categories/${id}`);
      const data = response?.data !== undefined ? response.data : response;
      return normalizeCategory(data);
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
    const payload = {
      name: categoryData.name?.trim(),
      slug: categoryData.slug?.trim() || undefined,
      description: categoryData.description?.trim() || null,
      image: categoryData.image || categoryData.imageUrl || null,
      icon: categoryData.icon?.trim() || null,
      displayOrder: Number(categoryData.displayOrder) || 0
    };
    const response = await apiClient.post('/categories', payload);
    return normalizeCategory(response);
  }

  /**
   * UPDATE: Updates an existing category (Admin action)
   * Endpoint: PUT /categories/:id
   * @param {string|number} id
   * @param {Object} categoryData
   */
  async update(id, categoryData) {
    const payload = {
      name: categoryData.name?.trim(),
      slug: categoryData.slug?.trim() || undefined,
      description: categoryData.description?.trim() || null,
      image: categoryData.image || categoryData.imageUrl || null,
      icon: categoryData.icon?.trim() || null,
      displayOrder: Number(categoryData.displayOrder) || 0,
      isActive: categoryData.isActive !== undefined ? Boolean(categoryData.isActive) : true
    };
    const response = await apiClient.put(`/categories/${id}`, payload);
    return normalizeCategory(response);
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
