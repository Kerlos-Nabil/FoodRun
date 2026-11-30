/**
 * FoodRun — User Service
 * 
 * Purpose: Manages user profiles, delivery addresses, notifications, and reviews
 * via the backend REST API.
 */

import { apiClient } from './api-client.js';
import { normalizeUser } from './auth-service.js';

class UserService {
  /**
   * Fetch all registered users from the platform (Admin only)
   * Endpoint: GET /users
   * @returns {Promise<Array>} List of user objects
   */
  async getAll() {
    const list = await apiClient.get('/users');
    return Array.isArray(list) ? list.map(normalizeUser) : [];
  }

  /**
   * Find a specific user by their ID
   * Endpoint: GET /users/:id
   * @param {string|number} userId
   * @returns {Promise<Object|null>}
   */
  async getById(userId) {
    if (!userId) return null;
    try {
      const response = await apiClient.get(`/users/${userId}`);
      return normalizeUser(response);
    } catch (error) {
      console.warn(`[UserService] Failed to load user with ID "${userId}":`, error.message);
      return null;
    }
  }

  /**
   * Update and save user profile information
   * Endpoint: PUT /users/:id
   * @param {string|number} userId
   * @param {Object} updatedFields
   * @returns {Promise<Object>}
   */
  async updateProfile(userId, updatedFields) {
    const response = await apiClient.put(`/users/${userId}`, updatedFields);
    return normalizeUser(response);
  }

  /**
   * Get all delivery addresses for a given user
   * Endpoint: GET /addresses?userId=:userId
   * @param {string|number} userId
   * @returns {Promise<Array>}
   */
  async getAddresses(userId) {
    if (!userId) return [];
    try {
      const response = await apiClient.get('/addresses', { userId });
      const list = Array.isArray(response) ? response : (response?.data || []);
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.warn(`[UserService] Could not fetch addresses for user "${userId}":`, error.message);
      return [];
    }
  }

  /**
   * Add a new delivery address for the user
   * Endpoint: POST /addresses
   * @param {string|number} userId
   * @param {Object} newAddressData
   * @returns {Promise<Object>}
   */
  async addAddress(userId, newAddressData) {
    return await apiClient.post('/addresses', {
      userId,
      ...newAddressData
    });
  }

  /**
   * Delete a delivery address
   * Endpoint: DELETE /addresses/:id
   * @param {string|number} userId
   * @param {string|number} addressId
   * @returns {Promise<boolean>}
   */
  async deleteAddress(userId, addressId) {
    await apiClient.delete(`/addresses/${addressId}`);
    return true;
  }

  /**
   * Get all notifications for a specific user
   * Endpoint: GET /notifications?userId=:userId
   * @param {string|number} userId
   * @returns {Promise<Array>}
   */
  async getNotifications(userId) {
    if (!userId) return [];
    try {
      const response = await apiClient.get('/notifications', { userId });
      const list = Array.isArray(response) ? response : (response?.data || []);
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.warn(`[UserService] Could not fetch notifications for user "${userId}":`, error.message);
      return [];
    }
  }

  /**
   * Mark a notification as read
   * Endpoint: PATCH /notifications/:id/read (or PUT)
   * @param {string|number} notificationId
   */
  async markNotificationRead(notificationId) {
    try {
      return await apiClient.patch(`/notifications/${notificationId}/read`, { isRead: true });
    } catch (e) {
      return await apiClient.put(`/notifications/${notificationId}`, { isRead: true });
    }
  }

  /**
   * Get customer reviews written by this user
   * Endpoint: GET /reviews?userId=:userId
   * @param {string|number} userId
   * @returns {Promise<Array>}
   */
  async getReviews(userId) {
    if (!userId) return [];
    try {
      const response = await apiClient.get('/reviews', { userId });
      const list = Array.isArray(response) ? response : (response?.data || []);
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.warn(`[UserService] Could not fetch reviews for user "${userId}":`, error.message);
      return [];
    }
  }
}

// Export single shared instance (Singleton Pattern)
export const userService = new UserService();
