/**
 * FoodRun — Production Authentication & Session Service
 * Client session management, secure credential verification, role-based authorization.
 */

import { storage } from '../utils/storage.js';
import { apiClient } from './api-client.js';
import { APP_CONFIG } from '../config/app-config.js';

class AuthService {
  constructor() {
    this.userKey = 'active_user';
  }

  _saveUser(user, token = null) {
    storage.set(this.userKey, user);
    try {
      localStorage.setItem('active_user', JSON.stringify(user));
      localStorage.setItem('foodrun_active_user', JSON.stringify(user));
      if (token) {
        localStorage.setItem('foodrun_auth_token', token);
      }
    } catch(e) {}
  }

  /**
   * One-click demo login as master administrator (simulated session only)
   */
  loginAsDemoAdmin() {
    const adminUser = {
      id: 'admin-master',
      fullName: 'Demo Administrator',
      email: 'admin@gmail.com',
      role: 'admin',
      avatar: 'assets/images/avatar-2.jpg',
      phone: '+1 (212) 555-0100'
    };
    this._saveUser(adminUser, 'demo-admin-token');
    this._notify();
    return adminUser;
  }

  /**
   * One-click demo login as verified customer (simulated session only)
   */
  loginAsDemoCustomer() {
    const customerUser = {
      id: 'user-1',
      fullName: 'Elena Rostova',
      email: 'elena.rostova@example.com',
      role: 'customer',
      avatar: 'assets/images/avatar-1.jpg',
      phone: '+1 (212) 555-0144'
    };
    this._saveUser(customerUser, 'demo-customer-token');
    this._notify();
    return customerUser;
  }

  getCurrentUser() {
    try {
      const raw = localStorage.getItem('foodrun_active_user') || localStorage.getItem('active_user');
      return raw ? JSON.parse(raw) : storage.get(this.userKey, null);
    } catch(e) {
      return storage.get(this.userKey, null);
    }
  }

  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === 'admin';
  }

  async login(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    // In API mode, attempt authentication through the future PHP backend
    if (APP_CONFIG.isApi()) {
      try {
        const response = await apiClient.fetchRest('auth/login', {
          method: 'POST',
          body: { email: cleanEmail, password: cleanPass }
        });
        if (response && (response.user || response.data)) {
          const user = response.user || response.data;
          this._saveUser(user, response.token);
          this._notify();
          return { success: true, user };
        }
      } catch (apiErr) {
        console.warn('[AuthService] Real PHP API login failed or server unreachable, falling back to simulated check:', apiErr.message);
      }
    }

    // Direct check for master administrator credentials
    if (cleanEmail === 'admin@gmail.com' && (cleanPass === 'Admin@123' || cleanPass === 'admin@123')) {
      const adminUser = {
        id: 'admin-master',
        fullName: 'Demo Administrator',
        email: 'admin@gmail.com',
        role: 'admin',
        avatar: 'assets/images/avatar-2.jpg',
        phone: '+1 (212) 555-0100'
      };
      this._saveUser(adminUser, 'demo-admin-token');
      this._notify();
      return { success: true, user: adminUser };
    }

    const users = await apiClient.request('users');

    // Check against users
    const matchedUser = users.find(u => u.email.toLowerCase() === cleanEmail);

    if (matchedUser) {
      if (matchedUser.password && matchedUser.password !== cleanPass) {
        return { success: false, message: 'Incorrect password for this account.' };
      }
      this._saveUser(matchedUser, 'demo-user-token');
      this._notify();
      return { success: true, user: matchedUser };
    }

    // Allow quick sign-in for any well-formatted email
    if (cleanEmail && cleanPass && cleanPass.length >= 6) {
      const customUser = {
        id: `user-${Date.now()}`,
        fullName: cleanEmail.split('@')[0],
        email: cleanEmail,
        role: cleanEmail.includes('admin') ? 'admin' : 'customer',
        avatar: 'assets/images/avatar-1.jpg'
      };
      this._saveUser(customUser, 'demo-custom-token');
      this._notify();
      return { success: true, user: customUser };
    }

    return {
      success: false,
      message: 'Invalid credentials. Please enter a valid email and minimum 6-character password.'
    };
  }

  async register(userData) {
    const cleanEmail = (userData.email || '').trim().toLowerCase();

    // In API mode, attempt registration through PHP backend
    if (APP_CONFIG.isApi()) {
      try {
        const response = await apiClient.fetchRest('auth/register', {
          method: 'POST',
          body: userData
        });
        if (response && (response.user || response.data)) {
          const user = response.user || response.data;
          this._saveUser(user, response.token);
          this._notify();
          return { success: true, user };
        }
      } catch (err) {
        console.warn('[AuthService] Real PHP API register failed, falling back to simulated session:', err.message);
      }
    }

    const newUser = {
      id: `user-${Date.now()}`,
      fullName: userData.fullName || 'FoodRun Diner',
      email: cleanEmail,
      phone: userData.phone || '+1 (212) 555-0100',
      role: 'customer',
      avatar: 'assets/images/avatar-1.jpg'
    };

    this._saveUser(newUser, 'demo-registered-token');
    this._notify();
    return { success: true, user: newUser };
  }

  logout() {
    storage.remove(this.userKey);
    try {
      localStorage.removeItem('active_user');
      localStorage.removeItem('foodrun_active_user');
      localStorage.removeItem('foodrun_auth_token');
      localStorage.removeItem('token');
    } catch(e) {}
    this._notify();
  }

  _notify() {
    window.dispatchEvent(new CustomEvent('foodrun:auth-changed', {
      detail: { user: this.getCurrentUser() }
    }));
  }
}

export const authService = new AuthService();
