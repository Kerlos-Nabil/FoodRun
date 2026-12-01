# FoodRun — Full-Stack Food Delivery Platform

![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?style=flat-square&logo=dotnet)
![ASP.NET Core](https://img.shields.io/badge/ASP.NET%20Core-Web%20API-512BD4?style=flat-square)
![EF Core](https://img.shields.io/badge/EF%20Core-10.0.15-0078D4?style=flat-square)
![SQL Server](https://img.shields.io/badge/Database-SQL%20Server-CC2927?style=flat-square&logo=microsoftsqlserver)
![Frontend](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20ES%20Modules-F7DF1E?style=flat-square&logo=javascript)
![Auth](https://img.shields.io/badge/Auth-JWT%20Bearer%20%2B%20Identity-10B981?style=flat-square)

**FoodRun** is a full-stack food delivery platform built with an **ASP.NET Core 10** backend following **Onion Architecture** and a zero-dependency **Vanilla JavaScript (ES Modules)** frontend styled in a Midnight Navy & Coral dark theme (`#0E1420`, `#161F30`, `#FF7043`).

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [Core Features](#2-core-features)
3. [Project Directory Structure](#3-project-directory-structure)
4. [Getting Started](#4-getting-started)
5. [Configuration](#5-configuration)
6. [Seeded Demo Accounts](#6-seeded-demo-accounts)
7. [Documentation Index](#7-documentation-index)
8. [Credits](#8-credits)

---

## 1. System Architecture

FoodRun cleanly separates the decoupled browser client from a layered .NET 10 REST API:

```mermaid
flowchart LR
    Client["Frontend Client\n(HTML5 / CSS3 / ES Modules)"]
    API["FoodRun.API\nControllers, CORS, Swagger,\nValidationFilter, GlobalExceptionMiddleware"]
    App["FoodRun.Application\nFeature Services, DTOs,\nFluentValidation, Mapping"]
    Infra["FoodRun.Infrastructure\nEF Core 10.0.15, Identity,\nJWT Generator, DataSeeder"]
    Domain["FoodRun.Domain\nEntities, Enums, ValueObjects"]
    DB[("SQL Server\n(FoodRun DB)")]

    Client -- "HTTP + JWT Bearer\n(ApiResponse / ErrorResponse)" --> API
    API --> App
    API --> Infra
    App --> Domain
    Infra --> App
    Infra --> Domain
    Infra --> DB
```

---

## 2. Core Features

### Customer Experience
* **Discovery & Search:** Dynamic active category bar, live keyword search across dishes and kitchens, cuisine filtering, sorting (`rating`, `fastest`, `fee`), and free-delivery toggle.
* **Dish & Kitchen Pages:** Rich dish details (ingredients, calories, dietary tags, availability) and restaurant menus powered by `GET /api/restaurants/{id}`.
* **Authentication & Security:** JWT login/registration with double-entry Confirm Password, regex strength enforcement (`^(?=.*[a-zA-Z])(?=.*\d).{6,}$`), and Show/Hide eye toggles.
* **Shopping Cart & Wishlist:** Persistent `localStorage` cart drawer & page with quantity steppers, promo coupon (`FOODRUN20`), and heart-toggle favorites (`wishlist.js`) across all dish views.
* **Checkout & Order Tracking:** Two-step authenticated checkout (`ShippingAddressDto` + `Card` / `Online` / `CashOnDelivery`), digital receipt confirmation, order history with one-click reorder, and live order tracking.
* **Account Hub:** Profile editing, saved delivery addresses (`area`, `building`, `apartment`, `deliveryNotes`), notifications center (single & batch mark-as-read), and role-distinct CSS/SVG default avatars.

### Admin Control Center (`/pages/admin/`)
* **KPI Dashboard:** Live revenue, order counts, pending queue, restaurant totals, and popular dishes.
* **Catalog Management:** Full CRUD for Categories (`activeOnly`, `displayOrder`, icons), Restaurants (address, phone, delivery fee/time, open/closed toggle, featured), and Dishes (pricing, prep time, dietary, calories, availability toggle).
* **Dispatch & Access Control:** Order status progression (`Pending` → `Preparing` → `OutForDelivery` → `Delivered` / `Cancelled`) and user directory with Admin role assignment (`Customer` / `Courier` / `Admin`).

### API Reliability & Standards
* **Unified Envelopes:** Consistent `ApiResponse<T>` (`{ success: true, message, data }`) and `ErrorResponse` (`{ success: false, message, errors }`).
* **Centralized Error Handling:** `GlobalExceptionHandlingMiddleware` maps domain/validation/auth errors to `400`, `401`, `403`, `404`, `409`, and `500`, handles client cancellations (`OperationCanceledException`), and hides stack traces outside Development.

---

## 3. Project Directory Structure

```text
FoodRun/
├── README.md                                                     # Project overview, architecture & setup guide
├── API_ENDPOINTS.md                                              # Complete 37-endpoint REST API & DTO reference
│
├── backend/
│   ├── README.md                                                 # Backend architecture, EF Core & configuration guide
│   └── FoodRun/
│       ├── FoodRun.sln                                           # Visual Studio / .NET 10 solution file
│       └── src/
│           ├── FoodRun.Domain/                                   # Enterprise Domain Layer (zero infrastructure lock-in)
│           │   ├── FoodRun.Domain.csproj
│           │   ├── Common/
│           │   │   └── ValueObject.cs                            # Base value object equality contract
│           │   ├── Entities/
│           │   │   ├── Address.cs                                # Saved customer delivery address
│           │   │   ├── Category.cs                               # Food category entity
│           │   │   ├── Food.cs                                   # Menu dish entity
│           │   │   ├── Notification.cs                           # User alert / notification entity
│           │   │   ├── Order.cs                                  # Order aggregate root
│           │   │   ├── OrderItem.cs                              # Order line-item entity
│           │   │   └── Restaurant.cs                             # Partner kitchen entity
│           │   ├── Enums/
│           │   │   ├── OrderStatus.cs                            # Pending, Preparing, OutForDelivery, Delivered, Cancelled
│           │   │   └── PaymentMethod.cs                          # CashOnDelivery, Card, Online
│           │   └── ValueObjects/
│           │       ├── CourierInfo.cs                            # Embedded courier details
│           │       └── ShippingAddress.cs                        # Embedded order delivery snapshot
│           │
│           ├── FoodRun.Application/                              # Application Layer (Use Cases, DTOs, Validators)
│           │   ├── FoodRun.Application.csproj
│           │   ├── DependencyInjection.cs                        # Scoped feature services & FluentValidation setup
│           │   ├── Common/
│           │   │   ├── Constants/AppRoles.cs                     # Admin, Customer, Courier role constants
│           │   │   ├── Interfaces/
│           │   │   │   ├── ICurrentUserService.cs                # Authenticated HTTP user claims accessor
│           │   │   │   ├── IDateTimeProvider.cs                  # Testable UTC clock abstraction
│           │   │   │   ├── IIdentityService.cs                   # Identity & role management contract
│           │   │   │   ├── IJwtTokenGenerator.cs                 # JWT token issuance contract
│           │   │   │   └── Repositories/                         # IGenericRepository, IUnitOfWork & entity repos
│           │   │   └── Models/
│           │   │       ├── PagedResult.cs                        # Paginated collection wrapper
│           │   │       └── PaginationParams.cs                   # PageNumber & PageSize (max 100)
│           │   ├── Features/
│           │   │   ├── Addresses/                                # IAddressService, AddressService, DTOs & Validators
│           │   │   ├── Analytics/                                # IAnalyticsService, AnalyticsService, DashboardStatsDto
│           │   │   ├── Authentication/                           # Login, Register, AuthResponse, UserDto & Validators
│           │   │   ├── Categories/                               # ICategoryService, CategoryService, DTOs & Validators
│           │   │   ├── Foods/                                    # IFoodService, FoodService, FilterParams & Validators
│           │   │   ├── Notifications/                            # INotificationService, NotificationService & DTOs
│           │   │   ├── Orders/                                   # IOrderService, OrderService, DTOs & Validators
│           │   │   ├── Restaurants/                              # IRestaurantService, RestaurantService & Validators
│           │   │   └── Users/                                    # IUserService, UserService, UpdateProfile/Role DTOs
│           │   └── Mapping/                                      # Entity ↔ DTO mapping extensions (6 feature mappers)
│           │
│           ├── FoodRun.Infrastructure/                           # Infrastructure Layer (EF Core, Identity, Seeding)
│           │   ├── FoodRun.Infrastructure.csproj
│           │   ├── DependencyInjection.cs                        # SQL Server, Identity, JWT Bearer & repositories DI
│           │   ├── Authentication/
│           │   │   ├── JwtSettings.cs                            # JWT issuer, audience, key & expiration config
│           │   │   └── JwtTokenGenerator.cs                      # HMAC-SHA256 JWT token generator
│           │   ├── Identity/
│           │   │   ├── DataSeed/IdentityDataSeeder.cs            # Identity seed helper
│           │   │   ├── Models/ApplicationUser.cs                 # Extended IdentityUser (FullName, AvatarUrl, IsActive)
│           │   │   ├── Services/IdentityService.cs               # UserManager / SignInManager & role operations
│           │   │   └── Settings/AdminSeedSettings.cs             # Default admin configuration options
│           │   ├── Migrations/                                   # EF Core SQL Server schema migrations & snapshot
│           │   ├── Persistence/
│           │   │   ├── Configurations/OrderConfiguration.cs      # Owned value-object & column precision mappings
│           │   │   ├── Context/ApplicationDbContext.cs           # EF Core IdentityDbContext
│           │   │   ├── DataSeed/FoodRunDataSeeder.cs             # Automatic startup roles, catalog, orders & users seeder
│           │   │   └── Repositories/                             # GenericRepository, UnitOfWork & 6 entity repositories
│           │   └── Services/
│           │       ├── CurrentUserService.cs                     # HttpContext user claims resolver
│           │       └── DateTimeProvider.cs                       # System DateTime.UtcNow implementation
│           │
│           └── FoodRun.API/                                      # Presentation Layer (HTTP Controllers & Middleware)
│               ├── FoodRun.API.csproj
│               ├── FoodRun.API.http                              # HTTP scratch requests
│               ├── Program.cs                                    # Pipeline setup, JSON options & auto-seeding
│               ├── appsettings.json                              # Kestrel, SQL Server, JWT & CORS configuration
│               ├── appsettings.Development.json
│               ├── Properties/launchSettings.json                # Local HTTP launch profile (port 5000)
│               ├── Contracts/Responses/
│               │   ├── ApiResponse.cs                            # Unified success envelope
│               │   └── ErrorResponse.cs                          # Unified error & validation envelope
│               ├── Controllers/
│               │   ├── BaseApiController.cs                      # Shared Success() & Created() response helpers
│               │   ├── AuthController.cs                         # /api/auth/*
│               │   ├── CategoriesController.cs                   # /api/categories/*
│               │   ├── RestaurantsController.cs                  # /api/restaurants/*
│               │   ├── FoodsController.cs                        # /api/foods/*
│               │   ├── OrdersController.cs                       # /api/orders/*
│               │   ├── UsersController.cs                        # /api/users/*
│               │   ├── AddressesController.cs                    # /api/addresses/*
│               │   ├── NotificationsController.cs                # /api/notifications/*
│               │   └── AdminAnalyticsController.cs               # /api/admin/dashboard-stats
│               ├── Extensions/
│               │   ├── CorsExtensions.cs                         # Dynamic localhost/127.0.0.1 & configured CORS
│               │   └── SwaggerExtensions.cs                      # OpenAPI + JWT Bearer Swagger security setup
│               ├── Filters/
│               │   └── ValidationFilter.cs                       # Automatic FluentValidation execution filter
│               └── Middleware/
│                   └── GlobalExceptionHandlingMiddleware.cs      # Centralized exception-to-HTTP-status handler
│
└── frontend/                                                     # Decoupled Web Client (HTML5 / CSS3 / ES Modules)
    ├── README.md                                                 # Frontend architecture & quick start guide
    ├── BACKEND_INTEGRATION.md                                    # Frontend–Backend endpoint & token contract
    ├── index.html                                                # Customer homepage (categories, dishes, cart drawer)
    │
    ├── assets/
    │   └── images/                                               # Category, dish, hero & restaurant photography
    │
    ├── css/
    │   ├── variables.css                                         # Midnight Navy & Coral design tokens
    │   ├── style.css                                             # Core layout, typography, cards & wishlist heart styles
    │   ├── components.css                                        # Forms, badges, status pills, modals & tables
    │   ├── admin.css                                             # Admin sidebar, topbar & KPI cards
    │   └── responsive.css                                        # Desktop, tablet & mobile breakpoints
    │
    ├── js/
    │   ├── main.js                                               # Homepage catalog loading, filtering & cart drawer
    │   ├── config/
    │   │   ├── api-config.js                                     # Centralized API_BASE_URL & endpoint routes
    │   │   └── app-config.js                                     # Backward-compatible config re-export
    │   ├── services/
    │   │   ├── api-client.js                                     # Fetch REST client (JWT injection & response unwrap)
    │   │   ├── auth-service.js                                   # Login, registration, session & normalizeUser()
    │   │   ├── category-service.js                               # Category API client & normalizeCategory()
    │   │   ├── restaurant-service.js                             # Restaurant API client
    │   │   ├── food-service.js                                   # Food catalog API client
    │   │   ├── order-service.js                                  # Orders, tracking & dashboard KPI API client
    │   │   ├── user-service.js                                   # Profile, role updates, addresses & notifications
    │   │   └── cart-service.js                                   # Persistent cart state, totals & promo engine
    │   ├── components/
    │   │   ├── navbar.js                                         # Shared top bar with cart badge & role avatar
    │   │   ├── footer.js                                         # Shared site footer
    │   │   ├── admin-layout.js                                   # Admin sidebar, topbar & auth guard
    │   │   ├── admin-bar.js                                      # Floating admin quick-navigation bar
    │   │   └── toast.js                                          # Toast feedback notifications
    │   └── utils/
    │       ├── helpers.js                                        # resolvePath(), query params, debounce & getAvatarHtml()
    │       ├── formatters.js                                     # Currency, dates & OrderStatus badge formatter
    │       ├── storage.js                                        # Prefixed localStorage JSON wrapper
    │       └── wishlist.js                                       # Shared favorites toggle & persistence utility
    │
    └── pages/
        ├── auth/
        │   ├── login.html                                        # Sign in with password visibility eye toggle
        │   ├── register.html                                     # Registration with confirm password, regex & eye toggles
        │   └── forgot-password.html                              # Password recovery view
        ├── restaurants/
        │   ├── index.html                                        # Restaurant directory, dynamic cuisine pills & sorting
        │   └── details.html                                      # Kitchen details & embedded menu ordering
        ├── food/
        │   ├── details.html                                      # Dish info, quantity selector, cart & wishlist actions
        │   └── search.html                                       # Live search across dishes & kitchens
        ├── cart/
        │   └── index.html                                        # Order bag, coupon application & cost breakdown
        ├── checkout/
        │   ├── index.html                                        # Step 1: Delivery address & saved locations
        │   ├── payment.html                                      # Step 2: Card, Online, or CashOnDelivery order submit
        │   └── confirmation.html                                 # Receipt confirmation & status badge
        ├── account/
        │   ├── profile.html                                      # Profile editor & non-image role avatar
        │   ├── orders.html                                       # Order history, status filters & reorder
        │   ├── order-tracking.html                               # Live tracking stepper & role-aware refresh/advance
        │   ├── addresses.html                                    # Saved addresses CRUD (area, building, notes, default)
        │   ├── wishlist.html                                     # Saved favorite dishes management
        │   └── notifications.html                                # Alerts center (click-to-read & mark all read)
        └── admin/
            ├── index.html                                        # Admin KPI dashboard
            ├── categories.html                                   # Category CRUD modal & visibility toggles
            ├── restaurants.html                                  # Restaurant CRUD, open/closed & featured toggles
            ├── products.html                                     # Dishes table, filtering & availability toggles
            ├── product-form.html                                 # Add / edit culinary dish form
            ├── orders.html                                       # Live orders table, status updates & item inspection
            └── users.html                                        # User directory, SVG avatars & Admin role assignment
```

---

## 4. Getting Started

### Prerequisites
* [.NET 10 SDK](https://dotnet.microsoft.com/)
* SQL Server (default local instance `Server=.`)
* Static HTTP server (`npx serve` or Python `http.server`)

### Step 1 — Start the Backend API

```bash
# Apply EF Core migrations to SQL Server (first-time setup)
dotnet ef database update --project backend/FoodRun/src/FoodRun.Infrastructure --startup-project backend/FoodRun/src/FoodRun.API

# Run the backend server (seeds initial data automatically on startup)
dotnet run --project backend/FoodRun/src/FoodRun.API
```

* **API Base URL:** `http://localhost:5000/api`
* **Swagger UI (Development):** `http://localhost:5000/swagger`

### Step 2 — Start the Frontend Client

Serve `frontend/` over HTTP so browser ES Modules load cleanly:

```bash
# Option A: Node.js
npx serve frontend

# Option B: Python
python -m http.server 3000 --directory frontend
```

Open **`http://localhost:3000`** in your browser. Dynamic CORS automatically allows any `localhost` or `127.0.0.1` origin.

---

## 5. Configuration

* **Backend ([`appsettings.json`](backend/FoodRun/src/FoodRun.API/appsettings.json)):**
  * `Kestrel.Endpoints.Http.Url` — defaults to `http://localhost:5000`
  * `ConnectionStrings.DefaultConnection` — defaults to `Server=.;Database=FoodRun;Integrated Security=True;TrustServerCertificate=True;`
  * `JwtSettings` — token signing key, issuer (`FoodRun`), audience (`FoodRunClient`), and expiry (`1440` min)
  * `Cors.AllowedOrigins` — explicit origin whitelist (plus dynamic localhost support in `CorsExtensions.cs`)
* **Frontend ([`api-config.js`](frontend/js/config/api-config.js)):**
  * Defaults to `http://localhost:5000/api`
  * Override at runtime without editing source files:
    ```javascript
    localStorage.setItem('foodrun_api_url', 'http://localhost:5000/api');
    ```

---

## 6. Seeded Demo Accounts

On startup, `FoodRunDataSeeder` automatically creates roles, categories, restaurants, dishes, sample addresses, sample orders, notifications, and the following accounts:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@foodrun.com` | `Admin@FoodRun123!` |
| **Customer** | `customer@foodrun.com` | `Customer@123` |
| **Courier** | `courier@foodrun.com` | `Courier@123` |

---

## 7. Documentation Index

| Document | Description |
| :--- | :--- |
| [**backend/README.md**](backend/README.md) | Deep dive into Onion Architecture, EF Core, FluentValidation, Identity, and API middleware |
| [**frontend/README.md**](frontend/README.md) | Frontend client architecture, design system, services, and UI modules |
| [**frontend/BACKEND_INTEGRATION.md**](frontend/BACKEND_INTEGRATION.md) | Endpoint mapping, JWT session handling, and payload conventions |
| [**API_ENDPOINTS.md**](API_ENDPOINTS.md) | Full 37-endpoint REST specification, DTO shapes, and ER diagram |

---

## 8. Credits

Developed by **Spaghetti Coders**
