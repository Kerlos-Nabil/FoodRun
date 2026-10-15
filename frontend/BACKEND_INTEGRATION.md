# FoodRun — Backend Integration & API Architecture Guide

This document outlines how data currently flows through the FoodRun frontend application and provides exact instructions on how to connect your future backend REST API.

---

## 1. Master Admin Credentials

An administrative master account has been pre-configured to grant complete access across every page, dashboard, and management portal in the project.

* **Email**: `admin@gmail.com`
* **Password**: `Admin@123`
* **Role**: `admin` (Full access to Admin Dashboard, Product Form, Categories Manager, Orders, Users, Restaurants, and Customer Store)

### How to Sign In:
1. Navigate to **[Sign In](pages/auth/login.html)** (or click "Sign In" in the top navigation bar).
2. Enter `admin@gmail.com` and `Admin@123`, or click the quick-fill button **"⚡ Admin (admin@gmail.com)"**.
3. Click **"Sign In to FoodRun"**.
4. You will be redirected immediately to the **Admin Dashboard** (`pages/admin/index.html`).
5. The navigation bar on every customer page will now prominently display the **"Admin Portal"** link and the **"⚡ Admin"** user badge.

---

## 2. Current Architecture: JSON Data Layer

All frontend data is currently decoupled from UI components and served via the centralized API client layer:

* Configuration file: [`js/config/api-config.js`](js/config/api-config.js)
* Client handler: [`js/services/api-client.js`](js/services/api-client.js)
* Static JSON data folder: [`data/`](data/)

### Data Endpoints Mapping:
| Resource | Mock JSON File | Future REST Endpoint |
| :--- | :--- | :--- |
| **Foods & Dishes** | `data/foods.json` | `GET /api/foods`, `POST /api/foods`, `PUT /api/foods/:id`, `DELETE /api/foods/:id` |
| **Restaurants** | `data/restaurants.json` | `GET /api/restaurants`, `GET /api/restaurants/:id` |
| **Categories** | `data/categories.json` | `GET /api/categories` |
| **Orders** | `data/orders.json` | `GET /api/orders`, `POST /api/orders`, `PUT /api/orders/:id` |
| **Users** | `data/users.json` | `GET /api/users`, `POST /api/auth/login`, `POST /api/auth/register` |
| **Addresses** | `data/addresses.json` | `GET /api/addresses`, `POST /api/addresses` |
| **Reviews** | `data/reviews.json` | `GET /api/reviews` |
| **Notifications** | `data/notifications.json` | `GET /api/notifications` |
| **Dashboard Stats** | `data/dashboard-stats.json` | `GET /api/admin/dashboard-stats` |

---

## 3. How to Connect Your Future Backend API

When you build your backend (in Node.js/Express, Python/Django/Flask, ASP.NET Core, or Go):

### Step 1: Open `frontend/js/config/api-config.js`
Change the `dataSource` from `'mock'` to `'rest'`, and update `apiBaseUrl` with your backend server port:

```javascript
export const apiConfig = {
  // 1. Change 'mock' to 'rest'
  dataSource: 'rest',

  // 2. Set your backend base URL
  apiBaseUrl: 'http://localhost:5000/api',

  // 3. (Optional) Adjust REST endpoint routes if your routes differ
  restEndpoints: {
    foods: '/foods',
    restaurants: '/restaurants',
    categories: '/categories',
    users: '/users',
    orders: '/orders',
    addresses: '/addresses',
    reviews: '/reviews',
    notifications: '/notifications',
    dashboardStats: '/admin/dashboard-stats'
  }
};
```

### Step 2: Homepage API Auto-Switch
In [`frontend/js/main.js`](js/main.js), `FoodRunApiConfig` is also exposed on `window.FoodRunApiConfig`.
When you switch `dataSource: 'rest'`, the homepage will automatically fetch dishes and restaurants from `${apiBaseUrl}/foods` and `${apiBaseUrl}/restaurants`!

---

## 4. Persistent Navigation Bar (Zero-Disappearance Guarantee)

* **Physical HTML Markup**: All 17 customer pages and all 7 admin pages contain the full navigation bar and sidebar directly inside their HTML files.
* **Resilient**: Even before JavaScript executes or if scripts are delayed, the navbar is 100% visible with all brand assets, links, and cart controls.
* **Auto-Sync**: As soon as scripts load, the navbar synchronizes with your `localStorage` cart badge and reveals the "Admin Portal" link whenever an admin account is signed in.
