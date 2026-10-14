/**
 * FoodRun — Food Service
 * Provides dishes data, search, filtering, and catalog mutations.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class FoodService {
  _getStorageData() {
    const defaultData = { added: [], updated: {}, deleted: [] };
    const data = storage.get('foodrun_products', null) || storage.get('demo_products', defaultData);
    return data;
  }

  _saveStorageData(data) {
    storage.set('foodrun_products', data);
    storage.remove('demo_products');
  }

  /**
   * Internal helper to merge static JSON data with local catalog mutations
   */
  async _getMergedList() {
    const staticList = await apiClient.request('foods');
    const catalogMutations = this._getStorageData();

    // Filter out deleted
    let list = staticList.filter(item => !catalogMutations.deleted.includes(item.id));

    // Apply updates
    list = list.map(item => {
      if (catalogMutations.updated[item.id]) {
        return { ...item, ...catalogMutations.updated[item.id] };
      }
      return item;
    });

    // Append newly added items
    if (Array.isArray(catalogMutations.added) && catalogMutations.added.length > 0) {
      list = [...catalogMutations.added, ...list];
    }

    return list;
  }

  async getAll(filters = {}) {
    let items = await this._getMergedList();

    if (filters.categoryId && filters.categoryId !== 'all') {
      items = items.filter(f => f.categoryId === filters.categoryId || f.categorySlug === filters.categoryId);
    }

    if (filters.restaurantId) {
      items = items.filter(f => f.restaurantId === filters.restaurantId);
    }

    if (filters.popularOnly) {
      items = items.filter(f => f.isPopular);
    }

    if (filters.query) {
      const q = filters.query.toLowerCase().trim();
      items = items.filter(f =>
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
      );
    }

    if (filters.maxPrice) {
      items = items.filter(f => f.price <= filters.maxPrice);
    }

    return items;
  }

  async getById(id) {
    const list = await this._getMergedList();
    return list.find(f => f.id === id) || null;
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

  // --- Catalog Client Mutations ---
  async create(productData) {
    const catalogMutations = this._getStorageData();
    const newId = `dish-custom-${Date.now()}`;
    const newProduct = {
      id: newId,
      ...productData,
      rating: 5.0,
      reviewCount: 1,
      isAvailable: productData.isAvailable !== undefined ? productData.isAvailable : true
    };

    catalogMutations.added.unshift(newProduct);
    this._saveStorageData(catalogMutations);
    return newProduct;
  }

  async update(id, productData) {
    const catalogMutations = this._getStorageData();

    // Check if it's in added list
    const addedIndex = catalogMutations.added.findIndex(p => p.id === id);
    if (addedIndex !== -1) {
      catalogMutations.added[addedIndex] = { ...catalogMutations.added[addedIndex], ...productData };
    } else {
      catalogMutations.updated[id] = { ...(catalogMutations.updated[id] || {}), ...productData };
    }

    this._saveStorageData(catalogMutations);
    return this.getById(id);
  }

  async delete(id) {
    const catalogMutations = this._getStorageData();

    // If it was added locally, remove from added list
    catalogMutations.added = catalogMutations.added.filter(p => p.id !== id);

    // If it's a static item, add to deleted list
    if (!catalogMutations.deleted.includes(id)) {
      catalogMutations.deleted.push(id);
    }

    delete catalogMutations.updated[id];
    this._saveStorageData(catalogMutations);
    return true;
  }
}

export const foodService = new FoodService();
