/**
 * FoodRun — Order Service
 * Manages orders, tracking, and persistent order mutations.
 */

import { apiClient } from './api-client.js';
import { storage } from '../utils/storage.js';

class OrderService {
  _getStorageData() {
    const defaultData = { created: [], updatedStatus: {} };
    // Read modern key or legacy key
    const data = storage.get('foodrun_orders', null) || storage.get('demo_orders', defaultData);
    return data;
  }

  _saveStorageData(data) {
    storage.set('foodrun_orders', data);
    storage.remove('demo_orders');
  }

  async _getMergedList() {
    const staticList = await apiClient.request('orders');
    const persistedOrders = this._getStorageData();

    // Apply status updates
    let list = staticList.map(ord => {
      if (persistedOrders.updatedStatus && persistedOrders.updatedStatus[ord.id]) {
        return { ...ord, status: persistedOrders.updatedStatus[ord.id] };
      }
      return ord;
    });

    // Prepend newly created orders
    if (Array.isArray(persistedOrders.created) && persistedOrders.created.length > 0) {
      list = [...persistedOrders.created, ...list];
    }

    return list;
  }

  async getAll() {
    return this._getMergedList();
  }

  async getById(id) {
    const list = await this._getMergedList();
    return list.find(o => o.id === id || o.orderNumber === id) || null;
  }

  async getByUserId(userId) {
    const list = await this._getMergedList();
    return list.filter(o => o.userId === userId);
  }

  async create(orderPayload) {
    const persistedOrders = this._getStorageData();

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

    persistedOrders.created.unshift(newOrder);
    this._saveStorageData(persistedOrders);
    return newOrder;
  }

  async updateStatus(id, newStatus) {
    const persistedOrders = this._getStorageData();

    // Check if created locally
    const createdIndex = (persistedOrders.created || []).findIndex(o => o.id === id);
    if (createdIndex !== -1) {
      persistedOrders.created[createdIndex].status = newStatus;
    } else {
      if (!persistedOrders.updatedStatus) persistedOrders.updatedStatus = {};
      persistedOrders.updatedStatus[id] = newStatus;
    }

    this._saveStorageData(persistedOrders);
    return this.getById(id);
  }

  async getDashboardStats() {
    const baseStats = await apiClient.request('dashboardStats');
    const persistedOrders = this._getStorageData();

    if (Array.isArray(persistedOrders.created) && persistedOrders.created.length > 0) {
      const addedRevenue = persistedOrders.created.reduce((sum, o) => sum + (o.total || 0), 0);
      return {
        ...baseStats,
        totalOrders: baseStats.totalOrders + persistedOrders.created.length,
        totalRevenue: baseStats.totalRevenue + addedRevenue,
        pendingOrders: baseStats.pendingOrders + persistedOrders.created.filter(o => o.status === 'pending').length
      };
    }

    return baseStats;
  }
}

export const orderService = new OrderService();
