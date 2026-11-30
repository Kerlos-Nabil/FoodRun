/**
 * FoodRun — Authentication & Session Service
 * 
 * Clean, lightweight authentication service managing user registration,
 * login, session persistence, and role verification via ASP.NET Core backend.
 */

import { apiClient } from './api-client.js';

const TOKEN_KEY = 'foodrun_auth_token';
const USER_KEY = 'foodrun_user';
const LEGACY_USER_KEY = 'active_user';

/**
 * Normalizes user model properties between ASP.NET Core UserDto and frontend conventions
 */
export function normalizeUser(user) {
  if (!user || typeof user !== 'object') return null;
  const role = (user.role || 'customer').toLowerCase();
  const phone = user.phone || user.phoneNumber || '';
  const avatar = user.avatarUrl || user.avatar || '';
  const createdAt = user.createdAt || user.createdAtUtc || '';
  return {
    ...user,
    role,
    phone,
    phoneNumber: phone,
    avatar,
    avatarUrl: avatar,
    createdAt,
    createdAtUtc: createdAt
  };
}

class AuthService {
  constructor() {
    // Automatically log out when receiving a 401 Unauthorized from backend
    if (typeof window !== 'undefined') {
      window.addEventListener('foodrun:unauthorized', () => {
        this.logout();
      });
    }
  }

  /**
   * Persists active user and JWT token to localStorage
   */
  _saveSession(user, token = null) {
    const normalized = normalizeUser(user);
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem('token', token);
      }
      if (normalized) {
        const json = JSON.stringify(normalized);
        localStorage.setItem(USER_KEY, json);
        localStorage.setItem(LEGACY_USER_KEY, json);
        localStorage.setItem('foodrun_active_user', json);
      }
    } catch (e) {
      console.warn('[AuthService] Storage write warning:', e);
    }
    this._broadcastAuthChange(normalized);
  }

  /**
   * Returns the currently authenticated user or null
   */
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_KEY) || localStorage.getItem(LEGACY_USER_KEY);
      return raw ? normalizeUser(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }

  /**
   * Retrieves active JWT token
   */
  getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || localStorage.getItem('token') || null;
    } catch {
      return null;
    }
  }

  /**
   * Returns true if a user session is active
   */
  isAuthenticated() {
    return Boolean(this.getToken() && this.getCurrentUser());
  }

  /**
   * Returns true if active user has Admin privileges
   */
  isAdmin() {
    const user = this.getCurrentUser();
    return Boolean(user && user.role?.toLowerCase() === 'admin');
  }

  /**
   * Authenticate user with email and password
   * Endpoint: POST /api/auth/login
   */
  async login(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    try {
      const result = await apiClient.post('/auth/login', {
        email: cleanEmail,
        password: cleanPassword
      });

      const user = result.user || result;
      const token = result.token || null;

      this._saveSession(user, token);
      return { success: true, user, token };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Invalid email or password.'
      };
    }
  }

  /**
   * Register a new user profile
   * Endpoint: POST /api/auth/register
   */
  async register(userData) {
    try {
      const payload = {
        email: (userData.email || '').trim().toLowerCase(),
        password: userData.password,
        fullName: (userData.fullName || '').trim(),
        phone: (userData.phone || '').trim() || null
      };

      const result = await apiClient.post('/auth/register', payload);

      const user = result.user || result;
      const token = result.token || null;

      this._saveSession(user, token);
      return { success: true, user, token };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Registration failed. Please check your input.'
      };
    }
  }

  /**
   * Verify session token with backend and refresh stored user profile
   * Endpoint: GET /api/auth/me
   */
  async checkSession() {
    const token = this.getToken();
    if (!token) return null;

    try {
      const user = await apiClient.get('/auth/me');
      if (user) {
        this._saveSession(user, token);
        return user;
      }
    } catch {
      this.logout();
    }
    return null;
  }

  /**
   * Sign out and clear stored session
   * Endpoint: POST /api/auth/logout
   */
  async logout() {
    try {
      if (this.getToken()) {
        await apiClient.post('/auth/logout', {}).catch(() => {});
      }
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(LEGACY_USER_KEY);
      localStorage.removeItem('token');
      localStorage.removeItem('foodrun_active_user');
      this._broadcastAuthChange(null);
    }
  }

  /**
   * Broadcast authentication state changes to other components
   */
  _broadcastAuthChange(user) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('foodrun:auth-changed', {
        detail: { user }
      }));
    }
  }
}

export const authService = new AuthService();
