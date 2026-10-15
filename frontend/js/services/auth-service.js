/**
 * FoodRun — Authentication & Session Service
 * 
 * Purpose: Manages user login, registration, logout, and role verification (Customer vs Admin).
 * Session Storage: Stores the currently authenticated user in localStorage.
 * Event Notification: Dispatches 'foodrun:auth-changed' whenever the login status changes.
 */

import { storage } from '../utils/storage.js';
import { apiClient } from './api-client.js';
import { APP_CONFIG } from '../config/app-config.js';

class AuthService {
  constructor() {
    this.sessionStorageKey = 'active_user';
  }

  /**
   * Helper: Saves user profile and optional token into storage
   */
  _saveSession(user, token = null) {
    storage.set(this.sessionStorageKey, user);
    try {
      localStorage.setItem('active_user', JSON.stringify(user));
      localStorage.setItem('foodrun_active_user', JSON.stringify(user));
      if (token) {
        localStorage.setItem('foodrun_auth_token', token);
      }
    } catch (e) {
      // Handles rare browser storage quota errors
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
   * Checks if any user is currently logged in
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
   * Quick 1-Click Login for Demo: Administrator Persona
   */
  loginAsDemoAdmin() {
    const adminPersona = {
      id: 'admin-master',
      fullName: 'Demo Administrator',
      email: 'admin@gmail.com',
      role: 'admin',
      avatar: 'assets/images/avatar-2.jpg',
      phone: '+1 (212) 555-0100'
    };
    this._saveSession(adminPersona, 'demo-admin-token');
    this._broadcastAuthChange();
    return adminPersona;
  }

  /**
   * Quick 1-Click Login for Demo: Regular Customer Persona
   */
  loginAsDemoCustomer() {
    const customerPersona = {
      id: 'user-1',
      fullName: 'Elena Rostova',
      email: 'elena.rostova@example.com',
      role: 'customer',
      avatar: 'assets/images/avatar-1.jpg',
      phone: '+1 (212) 555-0144'
    };
    this._saveSession(customerPersona, 'demo-customer-token');
    this._broadcastAuthChange();
    return customerPersona;
  }

  /**
   * Standard Login: Validates email and password
   * In Demo Mode: Verifies against mock users seed.
   * In API Mode: Calls the REST API backend.
   */
  async login(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    // 1. If configured in API mode, send request to REST server
    if (APP_CONFIG.isApi()) {
      try {
        const response = await apiClient.fetchRest('auth/login', {
          method: 'POST',
          body: { email: cleanEmail, password: cleanPassword }
        });
        if (response && (response.user || response.data)) {
          const user = response.user || response.data;
          this._saveSession(user, response.token);
          this._broadcastAuthChange();
          return { success: true, user };
        }
      } catch (apiError) {
        console.warn('[AuthService] API mode login failed, falling back to local credentials:', apiError.message);
      }
    }

    // 2. Direct check for default Admin master account
    if (cleanEmail === 'admin@gmail.com' && (cleanPassword === 'Admin@123' || cleanPassword === 'admin@123')) {
      const adminUser = {
        id: 'admin-master',
        fullName: 'Demo Administrator',
        email: 'admin@gmail.com',
        role: 'admin',
        avatar: 'assets/images/avatar-2.jpg',
        phone: '+1 (212) 555-0100'
      };
      this._saveSession(adminUser, 'demo-admin-token');
      this._broadcastAuthChange();
      return { success: true, user: adminUser };
    }

    // 3. Check against users dataset
    const userList = await apiClient.request('users');
    const matchedUser = userList.find(u => u.email.toLowerCase() === cleanEmail);

    if (matchedUser) {
      if (matchedUser.password && matchedUser.password !== cleanPassword) {
        return { success: false, message: 'Incorrect password for this account.' };
      }
      this._saveSession(matchedUser, 'demo-user-token');
      this._broadcastAuthChange();
      return { success: true, user: matchedUser };
    }

    // 4. Convenience fallback: allow any valid email and 6+ char password to log in
    if (cleanEmail && cleanPassword && cleanPassword.length >= 6) {
      const customUser = {
        id: `user-${Date.now()}`,
        fullName: cleanEmail.split('@')[0],
        email: cleanEmail,
        role: cleanEmail.includes('admin') ? 'admin' : 'customer',
        avatar: 'assets/images/avatar-1.jpg'
      };
      this._saveSession(customUser, 'demo-custom-token');
      this._broadcastAuthChange();
      return { success: true, user: customUser };
    }

    return {
      success: false,
      message: 'Invalid credentials. Please enter a valid email and minimum 6-character password.'
    };
  }

  /**
   * Registration: Creates a new user profile
   */
  async register(userData) {
    const cleanEmail = (userData.email || '').trim().toLowerCase();

    // 1. If in API mode, register on backend
    if (APP_CONFIG.isApi()) {
      try {
        const response = await apiClient.fetchRest('auth/register', {
          method: 'POST',
          body: userData
        });
        if (response && (response.user || response.data)) {
          const user = response.user || response.data;
          this._saveSession(user, response.token);
          this._broadcastAuthChange();
          return { success: true, user };
        }
      } catch (err) {
        console.warn('[AuthService] API registration failed, falling back to local creation:', err.message);
      }
    }

    // 2. Local Demo Registration
    const newUser = {
      id: `user-${Date.now()}`,
      fullName: userData.fullName || 'FoodRun Diner',
      email: cleanEmail,
      phone: userData.phone || '+1 (212) 555-0100',
      role: 'customer',
      avatar: 'assets/images/avatar-1.jpg'
    };

    this._saveSession(newUser, 'demo-registered-token');
    this._broadcastAuthChange();
    return { success: true, user: newUser };
  }

  /**
   * Logout: Clears current user session from storage and notifies UI
   */
  logout() {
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
    window.dispatchEvent(new CustomEvent('foodrun:auth-changed', {
      detail: { user: this.getCurrentUser() }
    }));
  }
}

// Export a single shared instance (Singleton Pattern)
export const authService = new AuthService();
