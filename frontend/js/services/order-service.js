/**
 * FoodRun — Orders & Fulfillment Service
 *
 * Connects frontend checkout, tracking, and admin pages to /api/orders and /api/admin/dashboard-stats.
 */

import { apiClient } from './api-client.js';

class OrderService {
  /**
   * Get orders (customers receive their own; admins/couriers can filter by userId or status)
   */
  async getAll(query = {}) {
    try {
      const data = await apiClient.get('/orders', query);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.warn('[OrderService] Failed to load orders:', error.message);
      return [];
    }
  }

  /**
   * Get single order by integer ID or orderNumber (e.g. "FR-20261201-1234")
   */
  async getById(id) {
    if (!id) return null;
    const isNumeric = /^\d+$/.test(String(id).trim());
    const endpoint = isNumeric ? `/orders/${id}` : `/orders/number/${encodeURIComponent(id)}`;
    try {
      return await apiClient.get(endpoint);
    } catch (error) {
      console.warn(`[OrderService] Failed to load order "${id}":`, error.message);
      return null;
    }
  }

  getByUserId(userId) {
    return this.getAll(userId ? { userId } : {});
  }

  create(orderPayload) {
    return apiClient.post('/orders', orderPayload);
  }

  /**
   * Update order status (Admin / Courier)
   * Endpoint: PUT /api/orders/{id}/status
   */
  updateStatus(id, status, courier = null) {
    const payload = courier ? { status, courier } : { status };
    return apiClient.put(`/orders/${id}/status`, payload);
  }

  /**
   * Get KPI metrics for Admin Dashboard
   * Endpoint: GET /api/admin/dashboard-stats
   */
  async getDashboardStats() {
    try {
      return await apiClient.get('/admin/dashboard-stats');
    } catch (error) {
      console.warn('[OrderService] Could not fetch dashboard stats:', error.message);
      return {
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        activeCustomers: 0,
        totalRestaurants: 0
      };
    }
  }
}

export const orderService = new OrderService();
