/**
 * FoodRun — Storage Utility
 * Safe wrapper around localStorage for client-side state persistence.
 */

const STORAGE_PREFIX = 'foodrun_';

function getFullKey(key) {
  if (!key) return '';
  return key.startsWith(STORAGE_PREFIX) ? key : `${STORAGE_PREFIX}${key}`;
}

export const storage = {
  get(key, defaultValue = null) {
    try {
      const fullKey = getFullKey(key);
      const raw = localStorage.getItem(fullKey);
      if (raw === null) return defaultValue;
      return JSON.parse(raw);
    } catch (err) {
      console.warn(`[Storage] Failed to read key "${key}":`, err);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      const fullKey = getFullKey(key);
      localStorage.setItem(fullKey, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn(`[Storage] Failed to write key "${key}":`, err);
      return false;
    }
  },

  remove(key) {
    try {
      const fullKey = getFullKey(key);
      localStorage.removeItem(fullKey);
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
