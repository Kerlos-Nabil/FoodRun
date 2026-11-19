# FoodRun — Backend Integration & REST API Guide

This project has been fully decoupled from all dummy mock datasets and demo navigation overlays. The entire application is wired to communicate with a live REST API backend via standard HTTP requests with JWT Bearer authentication.

---

## 1. REST API Configuration

All network requests flow through the centralized API configuration and client:
* **Configuration:** [`frontend/js/config/api-config.js`](frontend/js/config/api-config.js)
* **API Client:** [`frontend/js/services/api-client.js`](frontend/js/services/api-client.js)

### Configuring Your Backend Server URL

By default, the frontend sends requests to `http://localhost:5000/api`. You can customize this in two ways:

#### Option A: In Code (`api-config.js`)
Edit `DEFAULT_API_URL` in `frontend/js/config/api-config.js`:
```javascript
const DEFAULT_API_URL = 'http://localhost:5000/api'; // Change to your port (e.g. 8000, 3001, etc.)
```

#### Option B: In Browser Console / Runtime
You can override the target API URL on the fly in the browser console without touching code:
```javascript
APP_CONFIG.setApiUrl('http://localhost:8000/api');
```
This is stored in `localStorage` under `foodrun_api_url` and persists across refreshes.

---

## 2. API Endpoints Map

| Resource | HTTP Method | Endpoint Route | Description |
| :--- | :--- | :--- | :--- |
| **Auth Login** | `POST` | `/api/auth/login` | Email & password verification, returns `{ token, user }` |
| **Auth Register** | `POST` | `/api/auth/register` | New user registration, returns `{ token, user }` |
| **Auth Profile** | `GET` | `/api/auth/me` | Validates session token, returns current user |
| **Auth Logout** | `POST` | `/api/auth/logout` | Invalidates token (optional) |
| **Foods** | `GET` | `/api/foods` | List dishes (query filters: `categoryId`, `restaurantId`, `query`) |
| **Food Details** | `GET` | `/api/foods/:id` | Single dish details |
| **Create Food** | `POST` | `/api/foods` | Add new dish (Admin) |
| **Update Food** | `PUT` | `/api/foods/:id` | Update dish details/availability (Admin) |
| **Delete Food** | `DELETE` | `/api/foods/:id` | Remove dish from catalog (Admin) |
| **Restaurants** | `GET` | `/api/restaurants` | List partner kitchens (query: `cuisine`, `featured`, `query`) |
| **Restaurant Details** | `GET` | `/api/restaurants/:id` | Single restaurant details |
| **Create Restaurant** | `POST` | `/api/restaurants` | Onboard kitchen (Admin) |
| **Update Restaurant** | `PUT` | `/api/restaurants/:id` | Update kitchen details (Admin) |
| **Delete Restaurant** | `DELETE` | `/api/restaurants/:id` | Remove kitchen (Admin) |
| **Categories** | `GET` | `/api/categories` | List food categories |
| **Category Details** | `GET` | `/api/categories/:id` | Single category |
| **Create Category** | `POST` | `/api/categories` | Add category (Admin) |
| **Update Category** | `PUT` | `/api/categories/:id` | Update category (Admin) |
| **Delete Category** | `DELETE` | `/api/categories/:id` | Remove category (Admin) |
| **Orders** | `GET` | `/api/orders` | List orders (supports `?userId=...`) |
| **Order Details** | `GET` | `/api/orders/:id` | Single order tracking |
| **Create Order** | `POST` | `/api/orders` | Place new order on checkout |
| **Update Status** | `PATCH`/`PUT` | `/api/orders/:id/status` | Advance fulfillment status (`pending`, `preparing`, etc.) |
| **Users** | `GET` | `/api/users` | List platform users (Admin) |
| **User Profile** | `GET` | `/api/users/:id` | Get user details |
| **Update Profile** | `PUT` | `/api/users/:id` | Update user profile fields |
| **Addresses** | `GET` | `/api/addresses?userId=...` | Saved delivery addresses |
| **Add Address** | `POST` | `/api/addresses` | Save new delivery address |
| **Delete Address** | `DELETE` | `/api/addresses/:id` | Delete address |
| **Notifications** | `GET` | `/api/notifications?userId=...` | User notifications |
| **Mark Read** | `PATCH`/`PUT` | `/api/notifications/:id/read` | Mark notification as read |
| **Reviews** | `GET` | `/api/reviews?userId=...` | User reviews |
| **Dashboard Stats** | `GET` | `/api/admin/dashboard-stats` | Platform metrics (revenue, order counts) |

---

## 3. Authentication & JWT Tokens

1. When a user signs in (`authService.login`), the backend should return:
   ```json
   {
     "token": "eyJhbGciOi...",
     "user": {
       "id": "usr-1",
       "fullName": "Marcus Vance",
       "email": "marcus@example.com",
       "role": "customer",
       "avatar": "assets/images/avatar-1.jpg"
     }
   }
   ```
2. The frontend automatically stores `token` in `localStorage.foodrun_auth_token` and attaches:
   ```
   Authorization: Bearer eyJhbGciOi...
   ```
   to all subsequent HTTP requests made by `apiClient`.
3. If an API request returns HTTP `401 Unauthorized`, the client automatically clears the session and notifies the UI to display the sign-in state.

---

## 4. Backend Seed Data

Initial datasets formatted for seeding your real database (MySQL, PostgreSQL, MongoDB, etc.) have been preserved in:
👉 [`backend/seed-data/`](../backend/seed-data/)
* `foods.json` — 18 curated dishes with prices, images, ingredients, categories
* `restaurants.json` — Partner kitchens with delivery times and ratings
* `categories.json` — Food categories (Burgers, Pizza, Sushi, etc.)
* `users.json` — User personas (Admin, Customer, Courier)
* `addresses.json` — Delivery addresses
* `orders.json` — Order fulfillment records
* `notifications.json` — User notifications
* `reviews.json` — Customer dining reviews
* `dashboard-stats.json` — Platform KPI statistics
