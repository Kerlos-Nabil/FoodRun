/**
 * FoodRun — Shopping Cart Service
 * 
 * Purpose: Manages all shopping cart business logic and calculation formulas.
 * Data Storage: Saves cart items in browser localStorage so items persist across pages.
 * Event Notification: Fires a 'foodrun:cart-updated' event whenever the cart changes
 *                    so the navbar badge and drawer update automatically.
 */

import { storage } from '../utils/storage.js';

class CartService {
  constructor() {
    this.cartStorageKey = 'cart';
    this.couponStorageKey = 'active_coupon';
    this._initializeDefaultCart();
  }

  /**
   * Initializes the cart with a sample dish on first visit for demonstration.
   */
  _initializeDefaultCart() {
    const existingItems = storage.get(this.cartStorageKey);
    if (!existingItems) {
      storage.set(this.cartStorageKey, [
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

  /**
   * Step 1: Read all current items in the cart
   * @returns {Array} List of cart item objects
   */
  getItems() {
    return storage.get(this.cartStorageKey, []);
  }

  /**
   * Step 2: Add a dish to the cart (or increase quantity if already present)
   * @param {Object} dish - The dish object to add
   * @param {number} quantity - Quantity to add (default: 1)
   */
  addItem(dish, quantity = 1) {
    const cartItems = this.getItems();
    const addQuantity = Math.max(1, parseInt(quantity, 10) || 1);
    
    // Check if dish is already in cart
    const existingItem = cartItems.find(item => item.id === dish.id);

    if (existingItem) {
      existingItem.quantity += addQuantity;
    } else {
      cartItems.push({
        id: dish.id,
        restaurantId: dish.restaurantId || 'rest-1',
        restaurantName: dish.restaurantName || 'Curated Kitchen',
        name: dish.name,
        price: parseFloat(dish.price) || 0,
        quantity: addQuantity,
        image: dish.image || 'assets/images/dish-1.jpg'
      });
    }

    // Save updated cart to localStorage and notify UI
    storage.set(this.cartStorageKey, cartItems);
    this._broadcastCartUpdate();
    return cartItems;
  }

  /**
   * Step 3: Increase or decrease quantity of an item
   * @param {string} dishId - Unique ID of the dish
   * @param {number} delta - Amount to change (+1 or -1)
   */
  updateQuantity(dishId, delta) {
    let cartItems = this.getItems();
    const targetItem = cartItems.find(item => item.id === dishId);

    if (targetItem) {
      targetItem.quantity += delta;
      
      // If quantity reaches 0 or below, remove item from cart
      if (targetItem.quantity <= 0) {
        cartItems = cartItems.filter(item => item.id !== dishId);
      }
      
      storage.set(this.cartStorageKey, cartItems);
      this._broadcastCartUpdate();
    }
    return cartItems;
  }

  /**
   * Step 4: Remove a dish completely from the cart
   * @param {string} dishId - ID of item to delete
   */
  removeItem(dishId) {
    let cartItems = this.getItems();
    cartItems = cartItems.filter(item => item.id !== dishId);
    storage.set(this.cartStorageKey, cartItems);
    this._broadcastCartUpdate();
    return cartItems;
  }

  /**
   * Step 5: Clear the entire cart and remove any active coupons
   */
  clearCart() {
    storage.set(this.cartStorageKey, []);
    storage.remove(this.couponStorageKey);
    this._broadcastCartUpdate();
  }

  /**
   * Step 6: Promo Code Engine
   * Applies a promo discount (e.g. 'FOODRUN20' gives 20% off)
   */
  applyCoupon(couponCode) {
    const formattedCode = (couponCode || '').trim().toUpperCase();
    if (formattedCode === 'FOODRUN20') {
      storage.set(this.couponStorageKey, { code: 'FOODRUN20', percentage: 20 });
      this._broadcastCartUpdate();
      return { success: true, message: 'Coupon FOODRUN20 applied (20% off)' };
    }
    return { success: false, message: 'Invalid promo code. Try "FOODRUN20".' };
  }

  getAppliedCoupon() {
    return storage.get(this.couponStorageKey, null);
  }

  removeCoupon() {
    storage.remove(this.couponStorageKey);
    this._broadcastCartUpdate();
  }

  /**
   * Step 7: Calculate total item count (used by navbar badge)
   */
  getTotalCount() {
    const cartItems = this.getItems();
    return cartItems.reduce((total, item) => total + (parseInt(item.quantity, 10) || 0), 0);
  }

  /**
   * Step 8: Price Calculations (Subtotal, Discount, Delivery Fee, Tax, Total)
   */
  getTotals() {
    const cartItems = this.getItems();
    
    // Subtotal = Sum of (price * quantity) for all items
    const subtotal = cartItems.reduce((sum, item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity, 10) || 0;
      return sum + (price * quantity);
    }, 0);

    // Discount calculation
    const activeCoupon = this.getAppliedCoupon();
    let discount = 0;
    if (activeCoupon && activeCoupon.percentage) {
      discount = (subtotal * activeCoupon.percentage) / 100;
    }

    // Commercial rule: Free delivery over $25, otherwise $1.99
    const deliveryFee = (subtotal > 25 || subtotal === 0) ? 0.00 : 1.99;
    
    // Tax calculation on discounted subtotal (~8.875% tax rate)
    const taxableSubtotal = Math.max(0, subtotal - discount);
    const tax = taxableSubtotal * 0.08875;
    
    // Final Grand Total
    const total = taxableSubtotal + deliveryFee + tax;

    return {
      subtotal,
      discount,
      deliveryFee,
      tax,
      total,
      itemCount: this.getTotalCount(),
      coupon: activeCoupon
    };
  }

  /**
   * Step 9: Broadcast custom event so all open pages/components sync instantly
   */
  _broadcastCartUpdate() {
    window.dispatchEvent(new CustomEvent('foodrun:cart-updated', {
      detail: {
        items: this.getItems(),
        totals: this.getTotals()
      }
    }));
  }
}

// Export a single shared instance (Singleton Pattern)
export const cartService = new CartService();
