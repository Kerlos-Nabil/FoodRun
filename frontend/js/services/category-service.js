/**
 * FoodRun — Category Service
 * Provides categories data and category mutations.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class CategoryService {
  _getStorageData() {
    const defaultData = { added: [], updated: {}, deleted: [] };
    const data = storage.get('foodrun_categories', null) || storage.get('demo_categories', defaultData);
    return data;
  }

  _saveStorageData(data) {
    storage.set('foodrun_categories', data);
    storage.remove('demo_categories');
  }

  async _getMergedList() {
    const staticList = await apiClient.request('categories');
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

  async getAll() {
    return this._getMergedList();
  }

  async getById(id) {
    const list = await this._getMergedList();
    return list.find(c => c.id === id || c.slug === id) || null;
  }

  async create(data) {
    const mutations = this._getStorageData();
    const newId = `cat-custom-${Date.now()}`;
    const newCat = {
      id: newId,
      count: 0,
      icon: '🍽️',
      ...data
    };

    mutations.added.unshift(newCat);
    this._saveStorageData(mutations);
    return newCat;
  }

  async update(id, data) {
    const mutations = this._getStorageData();
    const addedIndex = mutations.added.findIndex(c => c.id === id);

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
    mutations.added = mutations.added.filter(c => c.id !== id);

    if (!mutations.deleted.includes(id)) {
      mutations.deleted.push(id);
    }

    delete mutations.updated[id];
    this._saveStorageData(mutations);
    return true;
  }
}

export const categoryService = new CategoryService();
