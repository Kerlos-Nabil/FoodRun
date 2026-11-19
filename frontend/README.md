# FoodRun — Frontend Application

This directory contains the complete, decoupled frontend client for FoodRun, prepared for direct connection to your backend REST API.

## API Architecture
The application connects to your backend REST API via the centralized API client layer:
* **API Configuration:** [`js/config/api-config.js`](js/config/api-config.js)
* **REST Client:** [`js/services/api-client.js`](js/services/api-client.js)
* **Base URL:** Defaults to `http://localhost:5000/api` (changeable in `api-config.js` or via `localStorage.setItem('foodrun_api_url', 'YOUR_URL')`)

All frontend services (`foodService`, `restaurantService`, `categoryService`, `orderService`, `userService`, `authService`) communicate using standard HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) with automatic JWT Bearer token authentication.

## Quick Start (Serving the Frontend)
Serve this directory using any local static HTTP server:

```bash
# Using Node.js
npx serve frontend

# Or using Python
python -m http.server 3000 --directory frontend
```
Then open: `http://localhost:3000`

## Backend Integration
For endpoint specifications, database schema, and seed data, see:
* [Backend Seed Data](../backend/seed-data/)
* [Backend API Specification](../backend/API_SPECIFICATION.md)
* [Frontend Integration Guide](BACKEND_INTEGRATION.md)
