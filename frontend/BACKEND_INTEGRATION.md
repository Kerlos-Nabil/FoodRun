# FoodRun — Frontend & Backend Integration Guide

The **FoodRun** frontend communicates directly with the **FoodRun.API** ASP.NET Core 10 REST backend via standard `fetch` calls with JWT Bearer authentication. All mock JSON data and client-side mock overrides have been removed.

---

## 1. REST Client & Configuration

* **Config:** [`js/config/api-config.js`](js/config/api-config.js) (defaults `API_BASE_URL` to `http://localhost:5000/api`)
* **HTTP Client:** [`js/services/api-client.js`](js/services/api-client.js)

### Changing the Backend URL
Override without editing source files via browser DevTools:
```javascript
localStorage.setItem('foodrun_api_url', 'http://localhost:5000/api');
```
Or update `DEFAULT_URL` directly in [`js/config/api-config.js`](js/config/api-config.js).

### Response & Error Handling
* **Success (`ApiResponse<T>`):** `api-client.js` automatically unwraps `payload.data` when `payload.success === true`.
* **Errors (`ErrorResponse`):** Parses FluentValidation `errors` dictionaries or `message` strings into thrown `Error` instances displayed via toast notifications.
* **Unauthorized (`401`):** Dispatches `foodrun:unauthorized`, triggering automatic logout in `auth-service.js`.

---

## 2. Integrated Endpoints Map

| Feature | Method | Endpoint | Service Method |
| :--- | :--- | :--- | :--- |
| **Auth Login** | `POST` | `/api/auth/login` | `authService.login()` |
| **Auth Register** | `POST` | `/api/auth/register` | `authService.register()` |
| **Auth Session** | `GET` | `/api/auth/me` | `authService.checkSession()` |
| **Auth Logout** | `POST` | `/api/auth/logout` | `authService.logout()` |
| **Categories** | `GET` | `/api/categories?activeOnly=...` | `categoryService.getAll()` |
| **Category CRUD** | `POST` / `PUT` / `DELETE` | `/api/categories/{id}` | `categoryService.create/update/delete()` |
| **Restaurants** | `GET` | `/api/restaurants` | `restaurantService.getAll()` / `search()` |
| **Restaurant Details** | `GET` | `/api/restaurants/{id}` | `restaurantService.getById()` *(includes `foods`)* |
| **Restaurant CRUD** | `POST` / `PUT` / `DELETE` | `/api/restaurants/{id}` | `restaurantService.create/update/delete()` |
| **Foods** | `GET` | `/api/foods` | `foodService.getAll()` / `search()` |
| **Food Details** | `GET` | `/api/foods/{id}` | `foodService.getById()` |
| **Food CRUD** | `POST` / `PUT` / `DELETE` | `/api/foods/{id}` | `foodService.create/update/delete()` |
| **Orders** | `GET` / `POST` | `/api/orders` | `orderService.getAll()` / `create()` |
| **Order Lookup** | `GET` | `/api/orders/{id}` or `/api/orders/number/{orderNumber}` | `orderService.getById()` |
| **Order Status** | `PUT` | `/api/orders/{id}/status` | `orderService.updateStatus()` |
| **Users Directory** | `GET` | `/api/users` | `userService.getAll()` |
| **User Profile** | `GET` / `PUT` | `/api/users/{id}` | `userService.getById()` / `updateProfile()` |
| **User Role** | `PUT` | `/api/users/{id}/role` | `userService.updateRole()` |
| **Addresses** | `GET` / `POST` / `DELETE` | `/api/addresses/{id}` | `userService.getAddresses/addAddress/deleteAddress()` |
| **Notifications** | `GET` | `/api/notifications` | `userService.getNotifications()` |
| **Unread Count** | `GET` | `/api/notifications/unread-count` | `userService.getUnreadNotificationCount()` |
| **Mark Read** | `PUT` | `/api/notifications/{id}/read?isRead=true` | `userService.markNotificationRead()` |
| **Mark All Read** | `POST` | `/api/notifications/mark-all-read` | `userService.markAllNotificationsRead()` |
| **Dashboard KPIs** | `GET` | `/api/admin/dashboard-stats` | `orderService.getDashboardStats()` |

---

## 3. Contract & UI Conventions

* **Auth & Session:** Tokens are stored in `localStorage.foodrun_auth_token` and user objects in `localStorage.foodrun_user`. `normalizeUser()` normalizes lowercase `role`, `phone`, `avatarUrl`, and `createdAt`.
* **Default Avatars:** User, Courier, and Admin avatars are rendered via `getAvatarHtml(user, size)` in [`js/utils/helpers.js`](js/utils/helpers.js) using CSS gradients and inline SVG icons (no image files).
* **Enums & Formats:** `OrderStatus` (`Pending`, `Preparing`, `OutForDelivery`, `Delivered`, `Cancelled`) and `PaymentMethod` (`CashOnDelivery`, `Card`, `Online`) match ASP.NET Core `JsonStringEnumConverter` serialization.
* **Database Seeding:** Automatic database seeding runs on API startup via [`FoodRunDataSeeder.cs`](../backend/FoodRun/src/FoodRun.Infrastructure/Persistence/DataSeed/FoodRunDataSeeder.cs).
* **Further Docs:** See [`backend/README.md`](../backend/README.md) and [`API_ENDPOINTS.md`](../API_ENDPOINTS.md).
