/**
 * FoodRun — Centralized API Client
 * Orchestrates HTTP/Fetch requests, delegates to Mock JSON or future REST API,
 * and handles network errors and response parsing consistently.
 */

import { apiConfig } from '../config/api-config.js';
import { resolvePath } from '../utils/helpers.js';
import { fallbackData } from '../data/mock-fallback.js';

class ApiClient {
  constructor(config = apiConfig) {
    this.config = config;
  }

  /**
   * Main request method
   * @param {string} resource - key identifying endpoint (e.g. 'foods', 'restaurants')
   * @param {object} options - fetch options (method, query, body, headers)
   */
  async request(resource, options = {}) {
    const {
      method = 'GET',
      query = {},
      body = null,
      headers = {}
    } = options;

    const isDemoMode = (typeof this.config.isDemo === 'function')
      ? this.config.isDemo()
      : (this.config.MODE === 'demo' || this.config.dataSource === 'mock');

    if (isDemoMode) {
      return this.fetchMock(resource, { method, query, body });
    } else {
      return this.fetchRest(resource, { method, query, body, headers });
    }
  }

  /**
   * Mock Data Adapter: loads local static JSON files
   */
  async fetchMock(resource, { query = {} }) {
    const endpoint = this.config.mockEndpoints[resource];
    if (!endpoint) {
      throw new Error(`[ApiClient] Unknown mock resource: "${resource}"`);
    }

    const resolvedUrl = resolvePath(endpoint);

    try {
      const response = await fetch(resolvedUrl, {
        headers: { 'Accept': 'application/json' },
        cache: 'no-cache'
      });

      if (!response.ok) {
        throw new Error(`Failed to load ${resource} (HTTP ${response.status}: ${response.statusText})`);
      }

      let data = await response.json();
      return data;
    } catch (err) {
      if (fallbackData && fallbackData[resource]) {
        console.warn(`[ApiClient] fetch for "${resource}" failed (${err.message}). Serving embedded fallback data.`);
        return JSON.parse(JSON.stringify(fallbackData[resource]));
      }
      console.error(`[ApiClient] Mock request failed for "${resource}" at "${resolvedUrl}":`, err);
      throw err;
    }
  }

  /**
   * Future REST API Adapter
   */
  async fetchRest(resource, { method, query = {}, body = null, headers = {} }) {
    const baseUrl = (this.config.API_BASE_URL || this.config.apiBaseUrl || '').replace(/\/$/, '');
    const endpoint = this.config.restEndpoints[resource] || `/${resource}`;
    let url = `${baseUrl}${endpoint}`;

    // Append query params if present
    const queryParams = new URLSearchParams(query).toString();
    if (queryParams) {
      url += `?${queryParams}`;
    }

    const token = (typeof localStorage !== 'undefined') ? (localStorage.getItem('foodrun_auth_token') || localStorage.getItem('token')) : null;

    const requestHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...headers
    };

    const fetchOptions = {
      method,
      headers: requestHeaders
    };

    if (body && method !== 'GET') {
      fetchOptions.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, fetchOptions);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData.message || `API request failed with status ${response.status}`;
        throw new Error(message);
      }
      return await response.json();
    } catch (err) {
      console.error(`[ApiClient] REST request failed for "${url}":`, err);
      throw err;
    }
  }
}

export const apiClient = new ApiClient();
