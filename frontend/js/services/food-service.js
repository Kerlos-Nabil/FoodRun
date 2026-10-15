/**
 * FoodRun — Food & Dishes Service
 * 
 * Purpose: Manages the culinary catalog (menu items, pricing, availability, and search).
 * Architecture: Provides standard CRUD methods (Create, Read, Update, Delete)
 *               and merges initial JSON mock data with any admin changes in localStorage.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class FoodService {
  constructor() {
    this.storageKey = 'foodrun_products';
  }

  /**
   * Helper: Reads local catalog modifications (added, updated, deleted items)
   */
  _getCatalogMutations() {
    const defaultData = { added: [], updated: {}, deleted: [] };
    return storage.get(this.storageKey, null) || storage.get('demo_products', defaultData);
  }

  /**
   * Helper: Saves local catalog modifications into browser storage
   */
  _saveCatalogMutations(mutations) {
    storage.set(this.storageKey, mutations);
    storage.remove('demo_products');
  }

  /**
   * Internal Helper: Combines base JSON dishes with any local admin edits
   * @returns {Promise<Array>} Complete list of active dishes
   */
  async _getMergedDishList() {
    // 1. Fetch default base dishes from JSON dataset
    const baseDishes = await apiClient.request('foods');
    const mutations = this._getCatalogMutations();

    // 2. Filter out any dishes deleted by the admin
    let activeDishes = baseDishes.filter(dish => !mutations.deleted.includes(dish.id));

    // 3. Apply any field edits made by the admin (price, name, etc.)
    activeDishes = activeDishes.map(dish => {
      if (mutations.updated[dish.id]) {
        return { ...dish, ...mutations.updated[dish.id] };
      }
      return dish;
    });

    // 4. Prepend newly created dishes added by the admin
    if (Array.isArray(mutations.added) && mutations.added.length > 0) {
      activeDishes = [...mutations.added, ...activeDishes];
    }

    return activeDishes;
  }

  /**
   * READ: Get all dishes with optional filtering (Category, Kitchen, Popular, Search Query)
   * @param {Object} filters - Filter criteria
   * @returns {Promise<Array>} Filtered dishes
   */
  async getAll(filters = {}) {
    let dishes = await this._getMergedDishList();

    // Filter by Category
    if (filters.categoryId && filters.categoryId !== 'all') {
      dishes = dishes.filter(dish => 
        dish.categoryId === filters.categoryId || dish.categorySlug === filters.categoryId
      );
    }

    // Filter by Kitchen / Restaurant ID
    if (filters.restaurantId) {
      dishes = dishes.filter(dish => dish.restaurantId === filters.restaurantId);
    }

    // Filter for Featured / Popular only
    if (filters.popularOnly) {
      dishes = dishes.filter(dish => dish.isPopular);
    }

    // Filter by Search Query (name or description)
    if (filters.query) {
      const searchKeyword = filters.query.toLowerCase().trim();
      dishes = dishes.filter(dish =>
        dish.name.toLowerCase().includes(searchKeyword) ||
        dish.description.toLowerCase().includes(searchKeyword)
      );
    }

    // Filter by Maximum Price
    if (filters.maxPrice) {
      dishes = dishes.filter(dish => dish.price <= filters.maxPrice);
    }

    return dishes;
  }

  /**
   * READ: Find a single dish by its unique ID
   * @param {string} id - Dish ID (e.g. 'dish-1')
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    const dishes = await this._getMergedDishList();
    return dishes.find(dish => dish.id === id) || null;
  }

  async getByRestaurant(restaurantId) {
    return this.getAll({ restaurantId });
  }

  async getByCategory(categoryId) {
    return this.getAll({ categoryId });
  }

  async search(query) {
    return this.getAll({ query });
  }

  /**
   * CREATE: Adds a new dish to the catalog (Admin action)
   * @param {Object} dishData - Form input data for new dish
   */
  async create(dishData) {
    const mutations = this._getCatalogMutations();
    const newDishId = `dish-custom-${Date.now()}`;
    const newDish = {
      id: newDishId,
      ...dishData,
      rating: 5.0,
      reviewCount: 1,
      isAvailable: dishData.isAvailable !== undefined ? dishData.isAvailable : true
    };

    mutations.added.unshift(newDish);
    this._saveCatalogMutations(mutations);
    return newDish;
  }

  /**
   * UPDATE: Updates properties of an existing dish (Admin action)
   * @param {string} id - Dish ID to update
   * @param {Object} dishData - Updated properties
   */
  async update(id, dishData) {
    const mutations = this._getCatalogMutations();
    const localIndex = mutations.added.findIndex(dish => dish.id === id);

    if (localIndex !== -1) {
      mutations.added[localIndex] = { ...mutations.added[localIndex], ...dishData };
    } else {
      mutations.updated[id] = { ...(mutations.updated[id] || {}), ...dishData };
    }

    this._saveCatalogMutations(mutations);
    return this.getById(id);
  }

  /**
   * DELETE: Removes a dish from the active catalog (Admin action)
   * @param {string} id - Dish ID to delete
   */
  async delete(id) {
    const mutations = this._getCatalogMutations();
    mutations.added = mutations.added.filter(dish => dish.id !== id);

    if (!mutations.deleted.includes(id)) {
      mutations.deleted.push(id);
    }

    delete mutations.updated[id];
    this._saveCatalogMutations(mutations);
    return true;
  }
}

// Export a single shared instance (Singleton Pattern)
export const foodService = new FoodService();
