/**
 * FoodRun — Wishlist Utility
 *
 * Manages favorite dish IDs in localStorage under 'foodrun_wishlist'.
 */

import { storage } from './storage.js';

const WISHLIST_KEY = 'foodrun_wishlist';

export function getWishlist() {
  const list = storage.get(WISHLIST_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function isWishlisted(foodId) {
  return getWishlist().some(id => String(id) === String(foodId));
}

export function toggleWishlist(foodId) {
  const list = getWishlist();
  const exists = list.some(id => String(id) === String(foodId));
  const updated = exists
    ? list.filter(id => String(id) !== String(foodId))
    : [...list, foodId];

  storage.set(WISHLIST_KEY, updated);
  return { added: !exists, list: updated };
}

export function removeFromWishlist(foodId) {
  const updated = getWishlist().filter(id => String(id) !== String(foodId));
  storage.set(WISHLIST_KEY, updated);
  return updated;
}
