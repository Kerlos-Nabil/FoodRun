/**
 * FoodRun — Storage Utility
 * 
 * Purpose: Safe and simple wrapper around the browser's localStorage.
 * Why use this wrapper?
 * 1. Automatically handles JSON encoding and decoding (so we can store objects and arrays).
 * 2. Adds a prefix ('foodrun_') to prevent conflicts with other apps in the same browser.
 * 3. Catches errors safely if storage is full or disabled.
 */

// All keys stored by FoodRun will start with this prefix
const STORAGE_KEY_PREFIX = 'foodrun_';

/**
 * Helper: Ensures every key has the 'foodrun_' prefix
 * @param {string} keyName 
 * @returns {string} Prefixed key name
 */
function getPrefixedKey(keyName) {
  if (!keyName) return '';
  return keyName.startsWith(STORAGE_KEY_PREFIX) ? keyName : `${STORAGE_KEY_PREFIX}${keyName}`;
}

export const storage = {
  /**
   * Read and parse an item from localStorage
   * @param {string} key - The key name to retrieve
   * @param {*} defaultValue - Value to return if key does not exist
   * @returns {*} Parsed JavaScript object, array, or default value
   */
  get(key, defaultValue = null) {
    try {
      const fullKey = getPrefixedKey(key);
      const rawStringValue = localStorage.getItem(fullKey);

      if (rawStringValue === null) {
        return defaultValue;
      }

      // Convert JSON string back to JavaScript object/array
      return JSON.parse(rawStringValue);
    } catch (error) {
      console.warn(`[Storage] Could not read key "${key}":`, error);
      return defaultValue;
    }
  },

  /**
   * Save an item into localStorage
   * @param {string} key - The key name to store under
   * @param {*} value - Any JavaScript object, array, string, or number
   * @returns {boolean} True if saved successfully, false otherwise
   */
  set(key, value) {
    try {
      const fullKey = getPrefixedKey(key);
      // Convert JavaScript data into a JSON string for localStorage
      const jsonString = JSON.stringify(value);
      localStorage.setItem(fullKey, jsonString);
      return true;
    } catch (error) {
      console.warn(`[Storage] Could not save key "${key}":`, error);
      return false;
    }
  },

  /**
   * Remove a specific item from localStorage
   * @param {string} key - The key name to remove
   * @returns {boolean}
   */
  remove(key) {
    try {
      const fullKey = getPrefixedKey(key);
      localStorage.removeItem(fullKey);
      return true;
    } catch (error) {
      console.warn(`[Storage] Could not delete key "${key}":`, error);
      return false;
    }
  },

  /**
   * Clear all FoodRun data from localStorage without affecting other sites
   * @returns {boolean}
   */
  clearAll() {
    try {
      const allStorageKeys = Object.keys(localStorage);
      allStorageKeys.forEach(currentKey => {
        if (currentKey.startsWith(STORAGE_KEY_PREFIX)) {
          localStorage.removeItem(currentKey);
        }
      });
      return true;
    } catch (error) {
      console.warn('[Storage] Could not clear FoodRun items:', error);
      return false;
    }
  }
};
