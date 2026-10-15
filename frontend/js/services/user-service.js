/**
 * FoodRun — User Service
 * 
 * Purpose: Manages user profiles, saved delivery addresses, notifications, and reviews.
 * Storage: Persists user-specific changes (profile edits, new addresses, read notifications)
 * in localStorage so data is remembered across page refreshes.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class UserService {
  /**
   * Fetch all registered users from the system
   * @returns {Promise<Array>} List of user objects
   */
  async getAll() {
    return await apiClient.request('users');
  }

  /**
   * Find a specific user by their ID and merge any locally saved profile edits
   * @param {string} userId - The unique identifier of the user (e.g. 'user-1')
   * @returns {Promise<Object|null>} User object with updated fields, or null
   */
  async getById(userId) {
    const allUsers = await this.getAll();
    const foundUser = allUsers.find(user => user.id === userId) || null;

    if (!foundUser) {
      return null;
    }

    // Check if the user has locally saved profile updates (e.g. changed phone or name)
    const savedProfileUpdates = storage.get(`user_profile_${userId}`, null);
    if (savedProfileUpdates) {
      return { ...foundUser, ...savedProfileUpdates };
    }

    return foundUser;
  }

  /**
   * Update and save user profile information to browser storage
   * @param {string} userId - The user ID to update
   * @param {Object} updatedFields - Object containing new profile fields (name, phone, etc.)
   * @returns {Promise<Object>} The updated user profile
   */
  async updateProfile(userId, updatedFields) {
    storage.set(`user_profile_${userId}`, updatedFields);
    return await this.getById(userId);
  }

  /**
   * Get all delivery addresses for a given user (combines seed data + user added addresses)
   * @param {string} userId - Defaults to 'user-1' for demo customer
   * @returns {Promise<Array>} Active delivery addresses
   */
  async getAddresses(userId = 'user-1') {
    // 1. Load initial default addresses from JSON
    const seedAddresses = await apiClient.request('addresses');
    
    // 2. Load custom addresses added by the user in this session
    const userCustomAddresses = storage.get(`user_addresses_${userId}`, []);
    
    // 3. Load IDs of addresses deleted by the user
    const deletedAddressIds = storage.get(`user_deleted_addresses_${userId}`, []);

    // 4. Combine custom addresses with seed addresses that belong to this user
    const userSeedAddresses = seedAddresses.filter(addr => addr.userId === userId);
    const combinedAddresses = [...userCustomAddresses, ...userSeedAddresses];

    // 5. Filter out any addresses that were deleted by the user
    const activeAddresses = combinedAddresses.filter(addr => !deletedAddressIds.includes(addr.id));
    return activeAddresses;
  }

  /**
   * Add a new delivery address for the user
   * @param {string} userId - Owner of the address
   * @param {Object} newAddressData - Address details (label, address, city, etc.)
   * @returns {Promise<Object>} The newly created address object
   */
  async addAddress(userId, newAddressData) {
    const userCustomAddresses = storage.get(`user_addresses_${userId}`, []);
    
    const newAddress = {
      id: `addr-custom-${Date.now()}`,
      userId: userId,
      ...newAddressData,
      isDefault: userCustomAddresses.length === 0 && !newAddressData.isDefault
    };

    // Add new address to top of the list and save
    userCustomAddresses.unshift(newAddress);
    storage.set(`user_addresses_${userId}`, userCustomAddresses);

    return newAddress;
  }

  /**
   * Delete a delivery address
   * @param {string} userId - Owner of the address
   * @param {string} addressId - ID of the address to delete
   * @returns {Promise<boolean>} Success confirmation
   */
  async deleteAddress(userId, addressId) {
    // Remove from custom addresses if it was created locally
    let userCustomAddresses = storage.get(`user_addresses_${userId}`, []);
    userCustomAddresses = userCustomAddresses.filter(addr => addr.id !== addressId);
    storage.set(`user_addresses_${userId}`, userCustomAddresses);

    // Track deleted ID so default seed addresses can also be hidden
    const deletedAddressIds = storage.get(`user_deleted_addresses_${userId}`, []);
    if (!deletedAddressIds.includes(addressId)) {
      deletedAddressIds.push(addressId);
      storage.set(`user_deleted_addresses_${userId}`, deletedAddressIds);
    }

    return true;
  }

  /**
   * Get all notifications for a specific user and check their read status
   * @param {string} userId - Defaults to 'user-1'
   * @returns {Promise<Array>} List of notifications
   */
  async getNotifications(userId = 'user-1') {
    const allNotifications = await apiClient.request('notifications');
    const readNotificationIds = storage.get('read_notifications', []);

    // Filter notifications for this user and determine if already marked as read
    const userNotifications = allNotifications
      .filter(item => item.userId === userId)
      .map(item => ({
        ...item,
        isRead: item.isRead || readNotificationIds.includes(item.id)
      }));

    return userNotifications;
  }

  /**
   * Mark a notification as read
   * @param {string} notificationId - ID of notification
   */
  async markNotificationRead(notificationId) {
    const readNotificationIds = storage.get('read_notifications', []);
    if (!readNotificationIds.includes(notificationId)) {
      readNotificationIds.push(notificationId);
      storage.set('read_notifications', readNotificationIds);
    }
  }

  /**
   * Get customer reviews written by this user
   * @param {string} userId - Defaults to 'user-1'
   * @returns {Promise<Array>} List of reviews
   */
  async getReviews(userId = 'user-1') {
    const allReviews = await apiClient.request('reviews');
    return allReviews.filter(review => review.userId === userId);
  }
}

// Export a single shared instance (Singleton Pattern)
export const userService = new UserService();
