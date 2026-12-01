# FoodRun — Frontend Client

This directory contains the standalone Vanilla JavaScript (ES Modules) frontend for **FoodRun**, wired directly to the **ASP.NET Core 10** backend (`FoodRun.API`).

---

## 1. Architecture & Modules

* **Configuration ([`js/config/api-config.js`](js/config/api-config.js)):** Centralizes `API_BASE_URL` (defaults to `http://localhost:5000/api`) and route constants. Override at runtime via `localStorage.setItem('foodrun_api_url', 'http://localhost:5000/api')`.
* **HTTP Client ([`js/services/api-client.js`](js/services/api-client.js)):** Injects `Authorization: Bearer <token>`, unwraps backend `ApiResponse<T>.data`, extracts FluentValidation `ErrorResponse` field errors, and dispatches `foodrun:unauthorized` on HTTP `401`.
* **Domain Services (`js/services/`):**
  * `auth-service.js` — Sign in, registration, session persistence, and `normalizeUser` mapping
  * `category-service.js` — Category catalog CRUD and homepage category bar data
  * `restaurant-service.js` — Restaurant listing, search, details, and admin management
  * `food-service.js` — Dish catalog queries, filtering, and admin CRUD
  * `order-service.js` — Order creation, order-number/ID lookup, status transitions (`PUT /orders/{id}/status`), and dashboard KPIs
  * `user-service.js` — Profile updates, admin role updates (`PUT /users/{id}/role`), addresses, and notifications
  * `cart-service.js` — Local shopping bag, quantity controls, promo code (`FOODRUN20`), and live badge updates
* **UI Components & Utilities (`js/components/`, `js/utils/`):**
  * `navbar.js`, `footer.js`, `admin-layout.js`, `admin-bar.js`, `toast.js`
  * `helpers.js` — Path resolution (`resolvePath`), query parsing, debouncing, and non-image CSS/SVG role avatars (`getAvatarHtml`)
  * `formatters.js` — Currency, dates, and `OrderStatus` badge mapping
  * `wishlist.js` & `storage.js` — `localStorage`-backed favorites toggles across dish cards and details views

---

## 2. Quick Start

Serve `frontend/` over a local HTTP server so ES Module imports work properly:

```bash
# Using Node.js
npx serve frontend

# Or using Python
python -m http.server 3000 --directory frontend
```

Then open **`http://localhost:3000`** with `FoodRun.API` running on `http://localhost:5000`.

---

## 3. Related Docs

* [Project Root README](../README.md)
* [Complete REST API Specification](../API_ENDPOINTS.md)
* [Backend Integration Guide](BACKEND_INTEGRATION.md)
