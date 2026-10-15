/**
 * FoodRun — API & Data Source Configuration
 * Re-exports the centralized APP_CONFIG for backward compatibility with existing services.
 */

import { APP_CONFIG } from './app-config.js';

export const apiConfig = APP_CONFIG;
export { APP_CONFIG };

