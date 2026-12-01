# FoodRun — Full-Stack Food Delivery Platform

**FoodRun** is a full-stack food delivery web application combining an **ASP.NET Core 10** backend built on **Onion Architecture** with a decoupled, zero-dependency **Vanilla JavaScript (ES Modules)** frontend featuring a Midnight Navy & Coral dark UI, customer ordering flow, and an Admin Control Center.

---

## 1. Architecture & Technology Stack

### Backend (`backend/FoodRun/`)
* **Framework:** .NET 10 (`net10.0`), ASP.NET Core Web API
* **Architecture:** Onion Architecture (`FoodRun.Domain` → `FoodRun.Application` → `FoodRun.Infrastructure` → `FoodRun.API`)
* **Database & ORM:** SQL Server with Entity Framework Core `10.0.15`
* **Authentication & Authorization:** ASP.NET Core Identity + JWT Bearer Tokens (`Admin`, `Customer`, `Courier` roles)
* **Validation & Error Handling:** FluentValidation (`ValidationFilter`), centralized `GlobalExceptionHandlingMiddleware`, and unified `ApiResponse<T>` / `ErrorResponse` JSON contracts
* **API Documentation:** OpenAPI / Swagger UI (`Swashbuckle.AspNetCore`) at `/swagger`

### Frontend (`frontend/`)
* **Markup & Styling:** Semantic HTML5 + modular CSS3 design tokens (`variables.css`, `style.css`, `components.css`, `admin.css`, `responsive.css`)
* **Client Logic:** Native Vanilla JavaScript (ES Modules) with zero build tools or external runtime dependencies
* **API Layer:** Centralized Fetch client (`api-client.js`) with automatic JWT Bearer injection, `ApiResponse<T>` unwrapping, and validation error parsing
* **UI Features:**
  * Authentication forms with password visibility eye toggles, regex validation, and double-entry confirmation
  * Dynamic category filtering, restaurant directory, dish details, and live search
  * Client-side shopping cart (`cart-service.js`) and dish favorites/wishlist (`wishlist.js`)
  * Two-step authenticated checkout, receipt confirmation, order history, and role-aware live order tracking
  * Saved delivery addresses and real-time notifications center
  * Role-distinct non-image CSS/SVG default avatars (`Admin`, `Courier`, `Customer`)
  * Full Admin Portal (KPI Dashboard, Categories, Restaurants, Dishes, Orders dispatch, Users & Role management)

---

## 2. Project Directory Structure

```text
FoodRun/
│
├── README.md                                          # Solution overview & setup guide
├── API_ENDPOINTS.md                                   # Complete REST API contract & schemas
│
├── backend/
│   └── FoodRun/
│       ├── FoodRun.sln
│       └── src/
│           ├── FoodRun.Domain/                        # Entities, Enums (OrderStatus, PaymentMethod), ValueObjects
│           ├── FoodRun.Application/                   # Feature Services, DTOs, FluentValidation Validators, Interfaces
│           ├── FoodRun.Infrastructure/                # EF Core DbContext, Migrations, IdentityService, DataSeed
│           └── FoodRun.API/                           # Controllers, Middleware, Filters, Extensions, Program.cs
│
└── frontend/
    ├── README.md                                      # Frontend quick start & module overview
    ├── BACKEND_INTEGRATION.md                         # Frontend-to-API integration guide
    ├── index.html                                     # Homepage (categories, popular dishes, cart drawer)
    │
    ├── pages/
    │   ├── auth/                                      # login.html, register.html, forgot-password.html
    │   ├── restaurants/                               # index.html, details.html
    │   ├── food/                                      # details.html, search.html
    │   ├── cart/                                      # index.html
    │   ├── checkout/                                  # index.html, payment.html, confirmation.html
    │   ├── account/                                   # profile.html, orders.html, order-tracking.html,
    │   │                                              # addresses.html, wishlist.html, notifications.html
    │   └── admin/                                     # index.html, categories.html, restaurants.html,
    │                                                  # products.html, product-form.html, orders.html, users.html
    │
    ├── assets/images/                                 # Dish, category & restaurant images
    ├── css/                                           # variables.css, style.css, components.css, admin.css, responsive.css
    └── js/
        ├── main.js                                    # Homepage initialization & dynamic catalog rendering
        ├── config/api-config.js                       # Centralized API_BASE_URL & endpoint routes
        ├── services/                                  # api-client, auth, category, restaurant, food, order, user, cart
        ├── components/                                # navbar, footer, admin-layout, admin-bar, toast
        └── utils/                                     # helpers (path & SVG avatars), formatters, storage, wishlist
```

---

## 3. Getting Started

### Prerequisites
* [.NET 10 SDK](https://dotnet.microsoft.com/)
* SQL Server (Local default instance `Server=.` configured in `appsettings.json`)
* Any local static HTTP server for the frontend (Node `serve` or Python `http.server`)

### 1. Run the Backend API

```bash
# Apply database migrations (if creating the database for the first time)
dotnet ef database update --project backend/FoodRun/src/FoodRun.Infrastructure --startup-project backend/FoodRun/src/FoodRun.API

# Run the API (starts on http://localhost:5000 and seeds initial data automatically)
dotnet run --project backend/FoodRun/src/FoodRun.API
```

* **API Base URL:** `http://localhost:5000/api`
* **Swagger UI (Development):** `http://localhost:5000/swagger`

### 2. Run the Frontend Client

Serve `frontend/` over HTTP (required for ES Modules):

```bash
# Using Node.js
npx serve frontend

# Or using Python
python -m http.server 3000 --directory frontend
```

Open **`http://localhost:3000`** in your browser. Dynamic CORS is configured for any `localhost` / `127.0.0.1` port.

### 3. Configuring a Custom Backend URL (Optional)
Update `DEFAULT_URL` in [`frontend/js/config/api-config.js`](frontend/js/config/api-config.js), or override at runtime in the browser console:

```javascript
localStorage.setItem('foodrun_api_url', 'http://localhost:5000/api');
```

---

## 4. Seeded Demo Accounts

`FoodRunDataSeeder` automatically populates roles, categories, restaurants, dishes, sample orders, addresses, notifications, and the following test accounts on startup:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@foodrun.com` | `Admin@FoodRun123!` |
| **Customer** | `customer@foodrun.com` | `Customer@123` |
| **Courier** | `courier@foodrun.com` | `Courier@123` |

---

## 5. Additional Documentation

* [**REST API Specification & Schemas**](API_ENDPOINTS.md)
* [**Frontend Application Guide**](frontend/README.md)
* [**Frontend–Backend Integration Guide**](frontend/BACKEND_INTEGRATION.md)
