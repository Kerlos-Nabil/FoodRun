/**
 * FoodRun — User Service
 *
 * Manages user profiles, delivery addresses, and notifications via the backend REST API.
 */

import { apiClient } from './api-client.js';
import { normalizeUser } from './auth-service.js';

class UserService {
  async getAll() {
    const list = await apiClient.get('/users');
    return Array.isArray(list) ? list.map(normalizeUser) : [];
  }

  async getById(userId) {
    if (!userId) return null;
    try {
      const response = await apiClient.get(`/users/${userId}`);
      return normalizeUser(response);
    } catch (error) {
      console.warn(`[UserService] Failed to load user "${userId}":`, error.message);
      return null;
    }
  }

  async updateProfile(userId, updatedFields) {
    const response = await apiClient.put(`/users/${userId}`, updatedFields);
    return normalizeUser(response);
  }

  async updateRole(userId, role) {
    const response = await apiClient.put(`/users/${userId}/role`, { role });
    return normalizeUser(response);
  }

  // --- Addresses (/api/addresses) ---

  async getAddresses(userId) {
    try {
      const list = await apiClient.get('/addresses', userId ? { userId } : {});
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.warn('[UserService] Could not fetch addresses:', error.message);
      return [];
    }
  }

  addAddress(userIdOrData, maybeData) {
    const addressData = maybeData || userIdOrData;
    return apiClient.post('/addresses', addressData);
  }

  async deleteAddress(userIdOrId, maybeId) {
    const addressId = maybeId || userIdOrId;
    await apiClient.delete(`/addresses/${addressId}`);
    return true;
  }

  // --- Notifications (/api/notifications) ---

  async getNotifications(userId, unreadOnly = false) {
    try {
      const query = {};
      if (userId) query.userId = userId;
      if (unreadOnly) query.unreadOnly = true;
      const list = await apiClient.get('/notifications', query);
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.warn('[UserService] Could not fetch notifications:', error.message);
      return [];
    }
  }

  async getUnreadNotificationCount() {
    try {
      const count = await apiClient.get('/notifications/unread-count');
      return typeof count === 'number' ? count : 0;
    } catch {
      return 0;
    }
  }

  markNotificationRead(notificationId, isRead = true) {
    return apiClient.put(`/notifications/${notificationId}/read`, null, {
      query: { isRead }
    });
  }

  markAllNotificationsRead() {
    return apiClient.post('/notifications/mark-all-read');
  }
}

export const userService = new UserService();
