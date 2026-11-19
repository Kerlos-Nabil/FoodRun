/**
 * FoodRun — Authentication & Session Service
 * 
 * Purpose: Manages user authentication, JWT session persistence, and role verification
 * via the backend REST API.
 */

import { storage } from '../utils/storage.js';
import { apiClient } from './api-client.js';

class AuthService {
  constructor() {
    this.sessionStorageKey = 'active_user';

    // Auto-logout when API returns 401 Unauthorized
    if (typeof window !== 'undefined') {
      window.addEventListener('foodrun:unauthorized', () => {
        this.logout();
      });
    }
  }

  /**
   * Helper: Saves user profile and JWT token into persistent browser storage
   */
  _saveSession(user, token = null) {
    storage.set(this.sessionStorageKey, user);
    try {
      localStorage.setItem('active_user', JSON.stringify(user));
      localStorage.setItem('foodrun_active_user', JSON.stringify(user));
      if (token) {
        localStorage.setItem('foodrun_auth_token', token);
        localStorage.setItem('token', token);
      }
    } catch (e) {
      console.warn('[AuthService] Storage write error:', e);
    }
  }

  /**
   * Reads currently active user profile from browser storage
   * @returns {Object|null} User object or null if not logged in
   */
  getCurrentUser() {
    try {
      const rawUser = localStorage.getItem('foodrun_active_user') || localStorage.getItem('active_user');
      return rawUser ? JSON.parse(rawUser) : storage.get(this.sessionStorageKey, null);
    } catch (e) {
      return storage.get(this.sessionStorageKey, null);
    }
  }

  /**
   * Retrieves active JWT token
   * @returns {string|null}
   */
  getToken() {
    try {
      return localStorage.getItem('foodrun_auth_token') || localStorage.getItem('token') || null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Checks if any user is currently authenticated
   * @returns {boolean}
   */
  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }

  /**
   * Checks if current logged-in user has Administrator role
   * @returns {boolean}
   */
  isAdmin() {
    const user = this.getCurrentUser();
    return user !== null && user.role === 'admin';
  }

  /**
   * Standard Login: Sends credentials to the REST API server
   * Endpoint: POST /auth/login
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    try {
      const response = await apiClient.post('/auth/login', {
        email: cleanEmail,
        password: cleanPassword
      });

      // Normalize user and token from standard response formats
      const user = response.user || response.data?.user || response.data || response;
      const token = response.token || response.accessToken || response.data?.token || null;

      if (!user || typeof user !== 'object') {
        throw new Error('Invalid response structure received from authentication server.');
      }

      this._saveSession(user, token);
      this._broadcastAuthChange();

      return { success: true, user, token };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Invalid email or password.'
      };
    }
  }

  /**
   * Registration: Creates a new user profile via the REST API
   * Endpoint: POST /auth/register
   * @param {Object} userData - Registration payload (fullName, email, phone, password)
   */
  async register(userData) {
    try {
      const response = await apiClient.post('/auth/register', userData);

      const user = response.user || response.data?.user || response.data || response;
      const token = response.token || response.accessToken || response.data?.token || null;

      if (user && typeof user === 'object') {
        this._saveSession(user, token);
        this._broadcastAuthChange();
        return { success: true, user, token };
      }

      return { success: true, user: userData };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Registration failed. Please verify your information.'
      };
    }
  }

  /**
   * Verifies current session token with the backend and updates local user profile
   * Endpoint: GET /auth/me
   */
  async checkSession() {
    const token = this.getToken();
    if (!token) return null;

    try {
      const response = await apiClient.get('/auth/me');
      const user = response.user || response.data || response;
      if (user) {
        this._saveSession(user, token);
        this._broadcastAuthChange();
        return user;
      }
    } catch (error) {
      // Token is invalid or expired
      this.logout();
    }
    return null;
  }

  /**
   * Logout: Clears current user session from storage, notifies API and UI
   * Endpoint: POST /auth/logout (optional backend invalidation)
   */
  async logout() {
    try {
      if (this.getToken()) {
        await apiClient.post('/auth/logout', {}).catch(() => {});
      }
    } catch (e) {}

    storage.remove(this.sessionStorageKey);
    try {
      localStorage.removeItem('active_user');
      localStorage.removeItem('foodrun_active_user');
      localStorage.removeItem('foodrun_auth_token');
      localStorage.removeItem('token');
    } catch (e) {}

    this._broadcastAuthChange();
  }

  /**
   * Broadcasts auth state change event across the app
   */
  _broadcastAuthChange() {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('foodrun:auth-changed', {
        detail: { user: this.getCurrentUser() }
      }));
    }
  }
}

// Export single shared instance (Singleton Pattern)
export const authService = new AuthService();
