/**
 * FoodRun — Storage Utility
 * Safe wrapper around localStorage for client-side state persistence.
 */

const STORAGE_PREFIX = 'foodrun_';

export const storage = {
  get(key, defaultValue = null) {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (raw === null) return defaultValue;
      return JSON.parse(raw);
    } catch (err) {
      console.warn(`[Storage] Failed to read key "${key}":`, err);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn(`[Storage] Failed to write key "${key}":`, err);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      return true;
    } catch (err) {
      console.warn(`[Storage] Failed to remove key "${key}":`, err);
      return false;
    }
  },

  clearAll() {
    try {
      Object.keys(localStorage).forEach(k => {
        if (k.startsWith(STORAGE_PREFIX)) {
          localStorage.removeItem(k);
        }
      });
      return true;
    } catch (err) {
      console.warn('[Storage] Failed to clear items:', err);
      return false;
    }
  }
};
