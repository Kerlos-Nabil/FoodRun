/**
 * FoodRun — Centralized REST API Client
 * 
 * Simple, robust HTTP client connecting the frontend to the ASP.NET Core backend.
 * Handles JWT bearer authentication, response unwrapping, and centralized error parsing.
 */

import { APP_CONFIG } from '../config/api-config.js';

class ApiClient {
  constructor(config = APP_CONFIG) {
    this.config = config;
  }

  /**
   * Builds the full URL for a given endpoint path
   */
  resolveUrl(endpoint) {
    const base = (this.config.API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${base}${path}`;
  }

  /**
   * Retrieves active auth token from localStorage
   */
  getAuthToken() {
    try {
      return localStorage.getItem('foodrun_auth_token') || null;
    } catch {
      return null;
    }
  }

  /**
   * Core request handler
   */
  async request(endpoint, options = {}) {
    const {
      method = 'GET',
      query = null,
      body = null,
      headers = {}
    } = options;

    let url = this.resolveUrl(endpoint);

    // Append query parameters
    if (query && typeof query === 'object') {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          params.append(key, String(val));
        }
      });
      const qs = params.toString();
      if (qs) url += (url.includes('?') ? '&' : '?') + qs;
    }

    // Prepare headers
    const token = this.getAuthToken();
    const reqHeaders = {
      'Accept': 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...headers
    };

    const fetchConfig = {
      method: method.toUpperCase(),
      headers: reqHeaders,
      ...(body && !['GET', 'HEAD'].includes(method.toUpperCase())
        ? { body: typeof body === 'string' ? body : JSON.stringify(body) }
        : {})
    };

    try {
      const response = await fetch(url, fetchConfig);

      // Handle 401 Unauthorized session expiration (skip login/logout endpoints)
      if (response.status === 401 && !endpoint.startsWith('/auth/login') && !endpoint.startsWith('/auth/logout')) {
        window.dispatchEvent(new CustomEvent('foodrun:unauthorized', { detail: { url } }));
      }

      // Parse JSON response safely
      let data = null;
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await response.json().catch(() => null);
      } else {
        const text = await response.text().catch(() => null);
        try { data = JSON.parse(text); } catch { data = text; }
      }

      // Check HTTP status code
      if (!response.ok) {
        let message = data?.message || data?.error || `Request failed with status ${response.status}`;
        
        // Extract validation error details if provided by FluentValidation
        if (data?.errors && typeof data.errors === 'object') {
          const fieldErrors = Object.values(data.errors).flat().filter(Boolean);
          if (fieldErrors.length > 0) {
            message = fieldErrors.join(' ');
          }
        }

        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      // Unwrap unified backend ApiResponse<T> ({ success: true, data: ... })
      if (data && typeof data === 'object' && 'data' in data && data.success === true) {
        return data.data;
      }

      return data;
    } catch (error) {
      console.error(`[ApiClient] Request to "${url}" failed:`, error.message);
      throw error;
    }
  }

  get(endpoint, query = {}, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET', query });
  }

  post(endpoint, body = {}, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', body });
  }

  put(endpoint, body = {}, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', body });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
