/**
 * FoodRun — Orders & Fulfillment Service
 * 
 * Purpose: Handles customer order checkout, status tracking, courier assignments,
 *          and platform KPI statistics for the Admin Dashboard.
 * Data Storage: Saves newly placed orders into localStorage so they appear immediately
 *               in customer history and admin dispatch without a backend server.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class OrderService {
  constructor() {
    this.storageKey = 'foodrun_orders';
  }

  /**
   * Helper: Reads local order modifications (newly placed orders, updated statuses)
   */
  _getOrderStorageData() {
    const defaultData = { created: [], updatedStatus: {} };
    return storage.get(this.storageKey, null) || storage.get('demo_orders', defaultData);
  }

  /**
   * Helper: Saves local order modifications into browser storage
   */
  _saveOrderStorageData(data) {
    storage.set(this.storageKey, data);
    storage.remove('demo_orders');
  }

  /**
   * Internal Helper: Merges base JSON orders with newly created demo orders
   * @returns {Promise<Array>} List of all active orders
   */
  async _getMergedOrderList() {
    const baseOrders = await apiClient.request('orders');
    const persistedData = this._getOrderStorageData();

    // 1. Apply any live status updates (e.g. pending -> out_for_delivery)
    let allOrders = baseOrders.map(order => {
      if (persistedData.updatedStatus && persistedData.updatedStatus[order.id]) {
        return { ...order, status: persistedData.updatedStatus[order.id] };
      }
      return order;
    });

    // 2. Prepend newly placed orders so newest appear first
    if (Array.isArray(persistedData.created) && persistedData.created.length > 0) {
      allOrders = [...persistedData.created, ...allOrders];
    }

    return allOrders;
  }

  /**
   * READ: Returns all orders for customer history and admin dispatch
   * @returns {Promise<Array>}
   */
  async getAll() {
    return this._getMergedOrderList();
  }

  /**
   * READ: Find a single order by ID or order tracking number (e.g. 'FR-78241')
   * @param {string} id - Order ID or Order Number
   * @returns {Promise<Object|null>}
   */
  async getById(id) {
    const allOrders = await this._getMergedOrderList();
    return allOrders.find(o => o.id === id || o.orderNumber === id) || null;
  }

  /**
   * READ: Filter orders placed by a specific user account
   * @param {string} userId - User identifier
   * @returns {Promise<Array>}
   */
  async getByUserId(userId) {
    const allOrders = await this._getMergedOrderList();
    return allOrders.filter(o => o.userId === userId);
  }

  /**
   * CREATE: Places a new customer order upon checkout completion
   * Generates tracking ID, courier assignment, and timestamp
   * @param {Object} orderPayload - Cart items, address, and payment details
   * @returns {Promise<Object>} Newly created order record
   */
  async create(orderPayload) {
    const persistedData = this._getOrderStorageData();

    const orderId = `ord-${Date.now().toString().slice(-4)}`;
    const orderNumber = `FR-${Math.floor(10000 + Math.random() * 90000)}`;

    const newOrder = {
      id: orderId,
      orderNumber,
      userId: orderPayload.userId || 'user-1',
      restaurantId: orderPayload.restaurantId || 'rest-1',
      restaurantName: orderPayload.restaurantName || 'Curated Kitchen',
      items: orderPayload.items || [],
      subtotal: orderPayload.subtotal || 0,
      deliveryFee: orderPayload.deliveryFee !== undefined ? orderPayload.deliveryFee : 0,
      discount: orderPayload.discount || 0,
      tax: orderPayload.tax || 0,
      total: orderPayload.total || 0,
      status: 'pending',
      paymentMethod: orderPayload.paymentMethod || 'Credit / Debit Card',
      shippingAddress: orderPayload.shippingAddress || {
        recipientName: 'Elena Rostova',
        street: '244 Madison Ave',
        city: 'New York, NY 10016'
      },
      createdAt: new Date().toISOString(),
      estimatedDelivery: new Date(Date.now() + 25 * 60000).toISOString(),
      courier: {
        name: 'David Kim',
        phone: '+1 (212) 555-0182',
        vehicle: 'Electric Cargo Scooter #12'
      }
    };

    persistedData.created.unshift(newOrder);
    this._saveOrderStorageData(persistedData);
    return newOrder;
  }

  /**
   * UPDATE: Updates order fulfillment status (Admin action)
   * Status values: 'pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'
   * @param {string} id - Order ID
   * @param {string} newStatus - Next status string
   */
  async updateStatus(id, newStatus) {
    const persistedData = this._getOrderStorageData();

    const createdIndex = (persistedData.created || []).findIndex(o => o.id === id);
    if (createdIndex !== -1) {
      persistedData.created[createdIndex].status = newStatus;
    } else {
      if (!persistedData.updatedStatus) persistedData.updatedStatus = {};
      persistedData.updatedStatus[id] = newStatus;
    }

    this._saveOrderStorageData(persistedData);
    return this.getById(id);
  }

  /**
   * STATS: Computes live metrics for Admin Dashboard
   * Aggregates total revenue, order count, and pending kitchen orders
   */
  async getDashboardStats() {
    const baseStats = await apiClient.request('dashboardStats');
    const persistedData = this._getOrderStorageData();

    if (Array.isArray(persistedData.created) && persistedData.created.length > 0) {
      const addedRevenue = persistedData.created.reduce((sum, o) => sum + (o.total || 0), 0);
      return {
        ...baseStats,
        totalOrders: baseStats.totalOrders + persistedData.created.length,
        totalRevenue: baseStats.totalRevenue + addedRevenue,
        pendingOrders: baseStats.pendingOrders + persistedData.created.filter(o => o.status === 'pending').length
      };
    }

    return baseStats;
  }
}

// Export a single shared instance (Singleton Pattern)
export const orderService = new OrderService();
