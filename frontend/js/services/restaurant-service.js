/**
 * FoodRun — Restaurant Service
 * Provides restaurants data, search, filtering, and kitchen mutations.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class RestaurantService {
  _getStorageData() {
    const defaultData = { added: [], updated: {}, deleted: [] };
    const data = storage.get('foodrun_restaurants', null) || storage.get('demo_restaurants', defaultData);
    return data;
  }

  _saveStorageData(data) {
    storage.set('foodrun_restaurants', data);
    storage.remove('demo_restaurants');
  }

  async _getMergedList() {
    const staticList = await apiClient.request('restaurants');
    const mutations = this._getStorageData();

    let list = staticList.filter(item => !mutations.deleted.includes(item.id));

    list = list.map(item => {
      if (mutations.updated[item.id]) {
        return { ...item, ...mutations.updated[item.id] };
      }
      return item;
    });

    if (Array.isArray(mutations.added) && mutations.added.length > 0) {
      list = [...mutations.added, ...list];
    }

    return list;
  }

  async getAll(filters = {}) {
    let items = await this._getMergedList();

    if (filters.cuisine && filters.cuisine !== 'all') {
      const c = filters.cuisine.toLowerCase();
      items = items.filter(r => r.cuisine.toLowerCase().includes(c));
    }

    if (filters.freeDelivery) {
      items = items.filter(r => r.deliveryFee === 0);
    }

    if (filters.minRating) {
      items = items.filter(r => r.rating >= filters.minRating);
    }

    if (filters.maxDeliveryTime) {
      items = items.filter(r => r.deliveryTime <= filters.maxDeliveryTime);
    }

    if (filters.query) {
      const q = filters.query.toLowerCase().trim();
      items = items.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    }

    if (filters.sortBy) {
      if (filters.sortBy === 'rating') {
        items.sort((a, b) => b.rating - a.rating);
      } else if (filters.sortBy === 'fastest') {
        items.sort((a, b) => a.deliveryTime - b.deliveryTime);
      } else if (filters.sortBy === 'fee') {
        items.sort((a, b) => a.deliveryFee - b.deliveryFee);
      }
    }

    return items;
  }

  async getById(id) {
    const list = await this._getMergedList();
    return list.find(r => r.id === id || r.slug === id) || null;
  }

  async getFeatured() {
    const list = await this._getMergedList();
    return list.filter(r => r.featured);
  }

  async search(query) {
    return this.getAll({ query });
  }

  async create(data) {
    const mutations = this._getStorageData();
    const newId = `rest-custom-${Date.now()}`;
    const newRestaurant = {
      id: newId,
      rating: 5.0,
      reviewCount: 1,
      isOpen: true,
      ...data
    };

    mutations.added.unshift(newRestaurant);
    this._saveStorageData(mutations);
    return newRestaurant;
  }

  async update(id, data) {
    const mutations = this._getStorageData();
    const addedIndex = mutations.added.findIndex(r => r.id === id);

    if (addedIndex !== -1) {
      mutations.added[addedIndex] = { ...mutations.added[addedIndex], ...data };
    } else {
      mutations.updated[id] = { ...(mutations.updated[id] || {}), ...data };
    }

    this._saveStorageData(mutations);
    return this.getById(id);
  }

  async delete(id) {
    const mutations = this._getStorageData();
    mutations.added = mutations.added.filter(r => r.id !== id);

    if (!mutations.deleted.includes(id)) {
      mutations.deleted.push(id);
    }

    delete mutations.updated[id];
    this._saveStorageData(mutations);
    return true;
  }
}

export const restaurantService = new RestaurantService();
