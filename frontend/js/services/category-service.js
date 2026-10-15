/**
 * FoodRun — Food Categories Service
 * 
 * Purpose: Manages culinary classifications (Burgers, Pizza, Sushi, Desserts, etc.).
 * Architecture: Provides CRUD operations and merges JSON category seeds with local edits.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class CategoryService {
  constructor() {
    this.storageKey = 'foodrun_categories';
  }

  /**
   * Helper: Reads local category modifications
   */
  _getCategoryStorageData() {
    const defaultData = { added: [], updated: {}, deleted: [] };
    return storage.get(this.storageKey, null) || storage.get('demo_categories', defaultData);
  }

  /**
   * Helper: Saves local category modifications into browser storage
   */
  _saveCategoryStorageData(data) {
    storage.set(this.storageKey, data);
    storage.remove('demo_categories');
  }

  /**
   * Internal Helper: Merges base JSON categories with local edits
   * @returns {Promise<Array>} Complete active categories list
   */
  async _getMergedCategoryList() {
    const baseCategories = await apiClient.request('categories');
    const mutations = this._getCategoryStorageData();

    // Filter out deleted categories
    let activeCategories = baseCategories.filter(item => !mutations.deleted.includes(item.id));

    // Apply updates
    activeCategories = activeCategories.map(item => {
      if (mutations.updated[item.id]) {
        return { ...item, ...mutations.updated[item.id] };
      }
      return item;
    });

    // Prepend newly added categories
    if (Array.isArray(mutations.added) && mutations.added.length > 0) {
      activeCategories = [...mutations.added, ...activeCategories];
    }

    return activeCategories;
  }

  /**
   * READ: Returns all categories
   * @returns {Promise<Array>}
   */
  async getAll() {
    return this._getMergedCategoryList();
  }

  /**
   * READ: Find a category by ID or slug
   * @param {string} id - Category ID or slug
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    const categories = await this._getMergedCategoryList();
    return categories.find(c => c.id === id || c.slug === id) || null;
  }

  /**
   * CREATE: Adds a new category (Admin action)
   */
  async create(categoryData) {
    const mutations = this._getCategoryStorageData();
    const newId = `cat-custom-${Date.now()}`;
    const newCategory = {
      id: newId,
      count: 0,
      icon: '🍽️',
      ...categoryData
    };

    mutations.added.unshift(newCategory);
    this._saveCategoryStorageData(mutations);
    return newCategory;
  }

  /**
   * UPDATE: Updates an existing category (Admin action)
   */
  async update(id, categoryData) {
    const mutations = this._getCategoryStorageData();
    const localIndex = mutations.added.findIndex(c => c.id === id);

    if (localIndex !== -1) {
      mutations.added[localIndex] = { ...mutations.added[localIndex], ...categoryData };
    } else {
      mutations.updated[id] = { ...(mutations.updated[id] || {}), ...categoryData };
    }

    this._saveCategoryStorageData(mutations);
    return this.getById(id);
  }

  /**
   * DELETE: Deletes a category from catalog (Admin action)
   */
  async delete(id) {
    const mutations = this._getCategoryStorageData();
    mutations.added = mutations.added.filter(c => c.id !== id);

    if (!mutations.deleted.includes(id)) {
      mutations.deleted.push(id);
    }

    delete mutations.updated[id];
    this._saveCategoryStorageData(mutations);
    return true;
  }
}

// Export a single shared instance (Singleton Pattern)
export const categoryService = new CategoryService();
