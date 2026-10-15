/**
 * FoodRun — Centralized API Client
 * 
 * Purpose: Handles all data requests in one central place.
 * Architecture:
 * 1. Demo Mode (Default): Reads static JSON files from the 'frontend/data/' directory.
 *    If the network fetch fails, it gracefully falls back to embedded sample data.
 * 2. API Mode (Future): Sends standard HTTP fetch requests (GET, POST, etc.) to a REST API.
 */

import { apiConfig } from '../config/api-config.js';
import { resolvePath } from '../utils/helpers.js';
import { fallbackData } from '../data/mock-fallback.js';

class ApiClient {
  constructor(config = apiConfig) {
    this.config = config;
  }

  /**
   * Main request method used by all services
   * @param {string} resource - Name of resource (e.g. 'foods', 'restaurants', 'orders')
   * @param {Object} options - Request options (method, query params, body)
   */
  async request(resource, options = {}) {
    const {
      method = 'GET',
      query = {},
      body = null,
      headers = {}
    } = options;

    // Determine if the app is currently running in Demo Mode
    const isDemoMode = (typeof this.config.isDemo === 'function')
      ? this.config.isDemo()
      : (this.config.MODE === 'demo' || this.config.dataSource === 'mock');

    if (isDemoMode) {
      // In demo mode, load from static JSON mock files
      return await this.fetchMockData(resource, { method, query, body });
    } else {
      // In production API mode, send real HTTP requests to the backend server
      return await this.fetchRestApi(resource, { method, query, body, headers });
    }
  }

  /**
   * Demo Mode Adapter: Fetches local JSON files from /data/ folder
   * @param {string} resource - Resource identifier
   */
  async fetchMockData(resource, { query = {} }) {
    const endpointPath = this.config.mockEndpoints[resource];
    if (!endpointPath) {
      throw new Error(`[ApiClient] Unknown mock resource: "${resource}"`);
    }

    // Convert relative path so it works from root or sub-pages
    const resolvedUrl = resolvePath(endpointPath);

    try {
      const response = await fetch(resolvedUrl, {
        headers: { 'Accept': 'application/json' },
        cache: 'no-cache'
      });

      if (!response.ok) {
        throw new Error(`Failed to load ${resource} (HTTP ${response.status}: ${response.statusText})`);
      }

      const jsonData = await response.json();
      return jsonData;
    } catch (error) {
      // Graceful fallback: If fetch fails (e.g. opened directly without web server), use embedded mock data
      if (fallbackData && fallbackData[resource]) {
        console.warn(`[ApiClient] Fetch failed for "${resource}". Using embedded fallback seed data.`);
        return JSON.parse(JSON.stringify(fallbackData[resource]));
      }
      console.error(`[ApiClient] Failed to load data for "${resource}" at "${resolvedUrl}":`, error);
      throw error;
    }
  }

  /**
   * REST API Adapter: Sends HTTP requests to a backend server (e.g. PHP / Node / Express)
   */
  async fetchRestApi(resource, { method, query = {}, body = null, headers = {} }) {
    const baseUrl = (this.config.API_BASE_URL || this.config.apiBaseUrl || '').replace(/\/$/, '');
    const endpoint = this.config.restEndpoints[resource] || `/${resource}`;
    let requestUrl = `${baseUrl}${endpoint}`;

    // Append URL query parameters if provided
    const queryString = new URLSearchParams(query).toString();
    if (queryString) {
      requestUrl += `?${queryString}`;
    }

    // Get stored JWT authentication token if present
    const authToken = (typeof localStorage !== 'undefined')
      ? (localStorage.getItem('foodrun_auth_token') || localStorage.getItem('token'))
      : null;

    const requestHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
      ...headers
    };

    const fetchOptions = {
      method: method,
      headers: requestHeaders
    };

    if (body && method !== 'GET') {
      fetchOptions.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(requestUrl, fetchOptions);
      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        const errorMessage = errorJson.message || `API request failed with status ${response.status}`;
        throw new Error(errorMessage);
      }
      return await response.json();
    } catch (error) {
      console.error(`[ApiClient] REST API request failed for "${requestUrl}":`, error);
      throw error;
    }
  }
}

// Export a single shared instance (Singleton Pattern)
export const apiClient = new ApiClient();
