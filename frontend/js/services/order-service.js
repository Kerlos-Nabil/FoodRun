/**
 * FoodRun — Orders & Fulfillment Service
 * 
 * Purpose: Handles customer order checkout, status tracking, courier assignments,
 * and platform KPI statistics via the backend REST API.
 */

import { apiClient } from './api-client.js';

class OrderService {
  /**
   * READ: Returns all orders for customer history and admin dispatch
   * Endpoint: GET /orders
   * @param {Object} query - Optional filters (status, userId, etc.)
   * @returns {Promise<Array>}
   */
  async getAll(query = {}) {
    const response = await apiClient.get('/orders', query);
    const list = Array.isArray(response) ? response : (response?.data || []);
    return Array.isArray(list) ? list : [];
  }

  /**
   * READ: Find a single order by ID or order tracking number
   * Endpoint: GET /orders/:id
   * @param {string|number} id
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    if (!id) return null;
    try {
      const response = await apiClient.get(`/orders/${id}`);
      return response?.data || response || null;
    } catch (error) {
      console.warn(`[OrderService] Failed to load order with ID "${id}":`, error.message);
      return null;
    }
  }

  /**
   * READ: Filter orders placed by a specific user account
   * Endpoint: GET /orders?userId=:userId
   * @param {string|number} userId
   * @returns {Promise<Array>}
   */
  async getByUserId(userId) {
    if (!userId) return [];
    return this.getAll({ userId });
  }

  /**
   * CREATE: Places a new customer order upon checkout completion
   * Endpoint: POST /orders
   * @param {Object} orderPayload - Cart items, shipping address, and payment details
   * @returns {Promise<Object>}
   */
  async create(orderPayload) {
    const response = await apiClient.post('/orders', orderPayload);
    return response?.data || response;
  }

  /**
   * UPDATE: Updates order fulfillment status (Admin / Courier action)
   * Status values: 'pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'
   * Endpoint: PATCH /orders/:id/status (or PUT /orders/:id)
   * @param {string|number} id
   * @param {string} newStatus
   */
  async updateStatus(id, newStatus) {
    try {
      return await apiClient.patch(`/orders/${id}/status`, { status: newStatus });
    } catch (e) {
      // Fallback to PUT if PATCH endpoint not configured
      return await apiClient.put(`/orders/${id}`, { status: newStatus });
    }
  }

  /**
   * STATS: Computes live metrics for Admin Dashboard
   * Endpoint: GET /admin/dashboard-stats
   */
  async getDashboardStats() {
    try {
      const response = await apiClient.get('/admin/dashboard-stats');
      return response?.data || response || {
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        activeCustomers: 0
      };
    } catch (error) {
      console.warn('[OrderService] Could not fetch dashboard stats:', error.message);
      return {
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        activeCustomers: 0
      };
    }
  }
}

// Export single shared instance (Singleton Pattern)
export const orderService = new OrderService();
