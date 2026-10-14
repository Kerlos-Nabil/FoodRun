/**
 * FoodRun — User Service
 * Manages user profiles, addresses, notifications, and customer reviews.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class UserService {
  async getAll() {
    return apiClient.request('users');
  }

  async getById(id) {
    const users = await this.getAll();
    const storedProfile = storage.get(`user_profile_${id}`);
    const user = users.find(u => u.id === id) || null;

    if (user && storedProfile) {
      return { ...user, ...storedProfile };
    }
    return user;
  }

  async updateProfile(id, profileData) {
    storage.set(`user_profile_${id}`, profileData);
    return this.getById(id);
  }

  async getAddresses(userId = 'user-1') {
    const staticAddresses = await apiClient.request('addresses');
    const customAddresses = storage.get(`user_addresses_${userId}`, []);
    return [...customAddresses, ...staticAddresses.filter(a => a.userId === userId)];
  }

  async addAddress(userId, address) {
    const customAddresses = storage.get(`user_addresses_${userId}`, []);
    const newAddr = {
      id: `addr-custom-${Date.now()}`,
      userId,
      ...address,
      isDefault: customAddresses.length === 0 && !address.isDefault
    };
    customAddresses.unshift(newAddr);
    storage.set(`user_addresses_${userId}`, customAddresses);
    return newAddr;
  }

  async getNotifications(userId = 'user-1') {
    const list = await apiClient.request('notifications');
    const readIds = storage.get('read_notifications', []);
    return list
      .filter(n => n.userId === userId)
      .map(n => ({
        ...n,
        isRead: n.isRead || readIds.includes(n.id)
      }));
  }

  async markNotificationRead(id) {
    const readIds = storage.get('read_notifications', []);
    if (!readIds.includes(id)) {
      readIds.push(id);
      storage.set('read_notifications', readIds);
    }
  }

  async getReviews(userId = 'user-1') {
    const list = await apiClient.request('reviews');
    return list.filter(r => r.userId === userId);
  }
}

export const userService = new UserService();
