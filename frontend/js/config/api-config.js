/**
 * FoodRun — API Configuration
 * 
 * Simple centralized configuration for connecting the frontend to the backend REST API.
 */

const STORAGE_KEY = 'foodrun_api_url';
const DEFAULT_URL = 'http://localhost:5000/api';

function getApiUrl() {
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_URL;
  } catch {
    return DEFAULT_URL;
  }
}

export const APP_CONFIG = {
  API_BASE_URL: getApiUrl()
};
