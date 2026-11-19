/**
 * FoodRun — Centralized REST API Client
 * 
 * Purpose: Handles all HTTP communication with the backend REST API.
 * Features:
 * 1. Automatic Authorization Header (Bearer JWT token from localStorage)
 * 2. Standardized HTTP methods (GET, POST, PUT, PATCH, DELETE)
 * 3. Query string builder for filters, searches, and pagination
 * 4. Unified error handling & response parsing
 * 5. Automatic 401 Unauthorized session expiration handling
 */

import { APP_CONFIG } from '../config/api-config.js';

class ApiClient {
  constructor(config = APP_CONFIG) {
    this.config = config;
  }

  /**
   * Resolve full API URL for an endpoint or resource identifier
   * @param {string} endpoint - Path or resource name (e.g. '/foods', 'foods', 'auth/login')
   * @returns {string}
   */
  resolveUrl(endpoint) {
    const baseUrl = (this.config.API_BASE_URL || this.config.apiBaseUrl || '').replace(/\/$/, '');
    
    // Check if endpoint is a mapped resource key (e.g. 'foods' -> '/foods')
    const mapped = this.config.restEndpoints && this.config.restEndpoints[endpoint];
    const path = mapped ? mapped : (endpoint.startsWith('/') ? endpoint : `/${endpoint}`);

    return `${baseUrl}${path}`;
  }

  /**
   * Retrieve active authentication token from browser storage
   * @returns {string|null}
   */
  getAuthToken() {
    try {
      return localStorage.getItem('foodrun_auth_token') || localStorage.getItem('token') || null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Main request method
   * @param {string} endpoint - Endpoint or resource identifier
   * @param {Object} options - Request options (method, headers, query, body)
   */
  async request(endpoint, options = {}) {
    const {
      method = 'GET',
      query = null,
      body = null,
      headers = {}
    } = options;

    let url = this.resolveUrl(endpoint);

    // Build query string if parameters provided
    if (query && typeof query === 'object') {
      const cleanParams = new URLSearchParams();
      Object.entries(query).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          cleanParams.append(key, String(val));
        }
      });
      const queryString = cleanParams.toString();
      if (queryString) {
        url += (url.includes('?') ? '&' : '?') + queryString;
      }
    }

    // Prepare default headers
    const authToken = this.getAuthToken();
    const requestHeaders = {
      'Accept': 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
      ...headers
    };

    const fetchConfig = {
      method: method.toUpperCase(),
      headers: requestHeaders
    };

    if (body && !['GET', 'HEAD'].includes(fetchConfig.method)) {
      fetchConfig.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    try {
      const response = await fetch(url, fetchConfig);

      // Handle HTTP 401 Unauthorized (expired or invalid token)
      if (response.status === 401) {
        window.dispatchEvent(new CustomEvent('foodrun:unauthorized', {
          detail: { url, status: 401 }
        }));
      }

      // Check if response has content to parse as JSON
      const contentType = response.headers.get('content-type') || '';
      let data = null;
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        try {
          data = JSON.parse(text);
        } catch (e) {
          data = text;
        }
      }

      if (!response.ok) {
        const message = (data && (data.message || data.error))
          ? (data.message || data.error)
          : `HTTP ${response.status}: ${response.statusText}`;
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      // Unwrap common backend envelope patterns { success: true, data: [...] }
      if (data && typeof data === 'object' && 'data' in data && (data.success === true || data.status === 'success')) {
        return data.data;
      }

      return data;
    } catch (error) {
      console.error(`[ApiClient] Request to "${url}" failed:`, error.message);
      throw error;
    }
  }

  // Convenience HTTP Methods

  async get(endpoint, query = {}, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET', query });
  }

  async post(endpoint, body = {}, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', body });
  }

  async put(endpoint, body = {}, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', body });
  }

  async patch(endpoint, body = {}, options = {}) {
    return this.request(endpoint, { ...options, method: 'PATCH', body });
  }

  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  // Backward compatibility methods
  async fetchRest(endpoint, options = {}) {
    return this.request(endpoint, options);
  }

  async fetchRestApi(resource, options = {}) {
    return this.request(resource, options);
  }
}

// Export singleton shared instance
export const apiClient = new ApiClient();
