/**
 * FoodRun — Cart Service
 * Centralized cart state management persisted in localStorage.
 * Dispatches 'foodrun:cart-updated' custom event for cross-component sync.
 */

import { storage } from '../utils/storage.js';

class CartService {
  constructor() {
    this.cartKey = 'cart';
    this.couponKey = 'active_coupon';
    this._initDefaultCartIfEmpty();
  }

  _initDefaultCartIfEmpty() {
    const existing = storage.get(this.cartKey);
    if (!existing) {
      // Introductory starter order item
      storage.set(this.cartKey, [
        {
          id: 'dish-1',
          restaurantId: 'rest-1',
          restaurantName: 'The Truffle Room',
          name: 'Wagyu Truffle Smash',
          price: 16.50,
          quantity: 1,
          image: 'assets/images/dish-1.jpg'
        }
      ]);
    }
  }

  getItems() {
    return storage.get(this.cartKey, []);
  }

  addItem(dish, quantity = 1) {
    const items = this.getItems();
    const cleanQty = Math.max(1, parseInt(quantity, 10) || 1);
    const existing = items.find(i => i.id === dish.id);

    if (existing) {
      existing.quantity += cleanQty;
    } else {
      items.push({
        id: dish.id,
        restaurantId: dish.restaurantId || 'rest-1',
        restaurantName: dish.restaurantName || 'Curated Kitchen',
        name: dish.name,
        price: parseFloat(dish.price) || 0,
        quantity: cleanQty,
        image: dish.image || 'assets/images/dish-1.jpg'
      });
    }

    storage.set(this.cartKey, items);
    this._notify();
    return items;
  }

  updateQuantity(dishId, delta) {
    let items = this.getItems();
    const item = items.find(i => i.id === dishId);

    if (item) {
      item.quantity += delta;
      if (item.quantity <= 0) {
        items = items.filter(i => i.id !== dishId);
      }
      storage.set(this.cartKey, items);
      this._notify();
    }
    return items;
  }

  removeItem(dishId) {
    let items = this.getItems();
    items = items.filter(i => i.id !== dishId);
    storage.set(this.cartKey, items);
    this._notify();
    return items;
  }

  clearCart() {
    storage.set(this.cartKey, []);
    storage.remove(this.couponKey);
    this._notify();
  }

  applyCoupon(code) {
    const cleanCode = (code || '').trim().toUpperCase();
    if (cleanCode === 'FOODRUN20') {
      storage.set(this.couponKey, { code: 'FOODRUN20', percentage: 20 });
      this._notify();
      return { success: true, message: 'Coupon FOODRUN20 applied (20% off)' };
    }
    return { success: false, message: 'Invalid promo code. Try "FOODRUN20".' };
  }

  getAppliedCoupon() {
    return storage.get(this.couponKey, null);
  }

  removeCoupon() {
    storage.remove(this.couponKey);
    this._notify();
  }

  getTotalCount() {
    const items = this.getItems();
    return items.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 0), 0);
  }

  getTotals() {
    const items = this.getItems();
    const subtotal = items.reduce((sum, item) => {
      const p = parseFloat(item.price) || 0;
      const q = parseInt(item.quantity, 10) || 0;
      return sum + p * q;
    }, 0);

    const coupon = this.getAppliedCoupon();
    let discount = 0;
    if (coupon && coupon.percentage) {
      discount = (subtotal * coupon.percentage) / 100;
    }

    // Delivery fee is free over $25, otherwise $1.99
    const deliveryFee = subtotal > 25 || subtotal === 0 ? 0.00 : 1.99;
    const taxableSubtotal = Math.max(0, subtotal - discount);
    const tax = taxableSubtotal * 0.08875; // NYC standard tax ~8.875%
    const total = taxableSubtotal + deliveryFee + tax;

    return {
      subtotal,
      discount,
      deliveryFee,
      tax,
      total,
      itemCount: this.getTotalCount(),
      coupon
    };
  }

  _notify() {
    window.dispatchEvent(new CustomEvent('foodrun:cart-updated', {
      detail: {
        items: this.getItems(),
        totals: this.getTotals()
      }
    }));
  }
}

export const cartService = new CartService();
