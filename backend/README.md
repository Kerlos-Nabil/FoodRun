# FoodRun — Backend REST API (`ASP.NET Core 10`)

The **FoodRun** backend is an **ASP.NET Core 10 (`.NET 10`)** Web API designed with **Onion Architecture**, **Entity Framework Core (`10.0.15`)**, **ASP.NET Core Identity + JWT Bearer authentication**, **FluentValidation (`12.2.0`)**, and centralized exception handling.

---

## 1. Onion Architecture & Solution Structure

```text
backend/
├── README.md                                                     # Backend architecture, EF Core & run guide
└── FoodRun/
    ├── FoodRun.sln                                               # .NET 10 Solution
    └── src/
        ├── FoodRun.Domain/                                       # Core Domain Layer (entities, enums, value objects)
        │   ├── FoodRun.Domain.csproj                             # net10.0, Microsoft.EntityFrameworkCore.Abstractions 10.0.15
        │   ├── Common/
        │   │   └── ValueObject.cs                                # Equality contract for owned value objects
        │   ├── Entities/
        │   │   ├── Address.cs                                    # Delivery address entity
        │   │   ├── Category.cs                                   # Culinary category entity
        │   │   ├── Food.cs                                       # Menu dish entity
        │   │   ├── Notification.cs                               # User notification entity
        │   │   ├── Order.cs                                      # Order aggregate root
        │   │   ├── OrderItem.cs                                  # Order line item entity
        │   │   └── Restaurant.cs                                 # Partner kitchen entity
        │   ├── Enums/
        │   │   ├── OrderStatus.cs                                # Pending, Preparing, OutForDelivery, Delivered, Cancelled
        │   │   └── PaymentMethod.cs                              # CashOnDelivery, Card, Online
        │   └── ValueObjects/
        │       ├── CourierInfo.cs                                # Owned courier info snapshot
        │       └── ShippingAddress.cs                            # Owned shipping address snapshot
        │
        ├── FoodRun.Application/                                  # Application Layer (services, DTOs, validators, mapping)
        │   ├── FoodRun.Application.csproj                        # net10.0, FluentValidation 12.2.0
        │   ├── DependencyInjection.cs                            # Registers validators & scoped feature services
        │   ├── Common/
        │   │   ├── Constants/AppRoles.cs                         # Admin, Customer, Courier constants
        │   │   ├── Interfaces/
        │   │   │   ├── ICurrentUserService.cs                    # Current HTTP user claims interface
        │   │   │   ├── IDateTimeProvider.cs                      # UTC time provider interface
        │   │   │   ├── IIdentityService.cs                       # Identity & role management contract
        │   │   │   ├── IJwtTokenGenerator.cs                     # JWT issuance contract
        │   │   │   └── Repositories/                             # IGenericRepository, IUnitOfWork & 6 repos
        │   │   └── Models/
        │   │       ├── PagedResult.cs                            # Paginated result DTO wrapper
        │   │       └── PaginationParams.cs                       # PageNumber & PageSize (max 100)
        │   ├── Features/
        │   │   ├── Addresses/                                    # AddressService, IAddressService, DTOs, Validator
        │   │   ├── Analytics/                                    # AnalyticsService, IAnalyticsService, DashboardStatsDto
        │   │   ├── Authentication/                               # AuthenticationService, Login/Register/UserDto, Validators
        │   │   ├── Categories/                                   # CategoryService, ICategoryService, DTOs, Validators
        │   │   ├── Foods/                                        # FoodService, IFoodService, FoodFilterParams, Validators
        │   │   ├── Notifications/                                # NotificationService, INotificationService, NotificationDto
        │   │   ├── Orders/                                       # OrderService, IOrderService, DTOs, Validators
        │   │   ├── Restaurants/                                  # RestaurantService, IRestaurantService, FilterParams, Validators
        │   │   └── Users/                                        # UserService, IUserService, UpdateProfile/Role DTOs, Validators
        │   └── Mapping/
        │       ├── AddressMappingExtensions.cs
        │       ├── CategoryMappingExtensions.cs
        │       ├── FoodMappingExtensions.cs
        │       ├── NotificationMappingExtensions.cs
        │       ├── OrderMappingExtensions.cs
        │       └── RestaurantMappingExtensions.cs
        │
        ├── FoodRun.Infrastructure/                               # Infrastructure Layer (EF Core, Identity, Migrations, Seeding)
        │   ├── FoodRun.Infrastructure.csproj                     # net10.0, EF Core SqlServer 10.0.15, Identity, JwtBearer
        │   ├── DependencyInjection.cs                            # Configures DbContext, Identity, JWT Bearer & repositories
        │   ├── Authentication/
        │   │   ├── JwtSettings.cs                                # JwtSettings options class
        │   │   └── JwtTokenGenerator.cs                          # HMAC-SHA256 JWT token generator
        │   ├── Identity/
        │   │   ├── DataSeed/IdentityDataSeeder.cs                # Role/user identity seed helper
        │   │   ├── Models/ApplicationUser.cs                     # Custom IdentityUser (FullName, AvatarUrl, IsActive)
        │   │   ├── Services/IdentityService.cs                   # UserManager, SignInManager & UpdateUserRoleAsync
        │   │   └── Settings/AdminSeedSettings.cs                 # AdminSeed configuration options
        │   ├── Migrations/
        │   │   ├── 20261128234822_InitialCreate.cs               # Initial SQL Server schema migration
        │   │   ├── 20261128234822_InitialCreate.Designer.cs
        │   │   └── ApplicationDbContextModelSnapshot.cs
        │   ├── Persistence/
        │   │   ├── Configurations/OrderConfiguration.cs          # Order owned types & decimal column mappings
        │   │   ├── Context/ApplicationDbContext.cs               # EF Core IdentityDbContext
        │   │   ├── DataSeed/FoodRunDataSeeder.cs                 # Automatic startup seed data
        │   │   └── Repositories/                                 # GenericRepository, UnitOfWork & 6 repositories
        │   └── Services/
        │       ├── CurrentUserService.cs                         # Extracts UserId & Roles from ClaimsPrincipal
        │       └── DateTimeProvider.cs                           # System DateTime.UtcNow provider
        │
        └── FoodRun.API/                                          # Presentation Layer (HTTP Controllers, Middleware, Filters)
            ├── FoodRun.API.csproj                                # net10.0, Swashbuckle.AspNetCore 6.6.2, EF Design 10.0.15
            ├── FoodRun.API.http                                  # Visual Studio HTTP test requests
            ├── Program.cs                                        # Middleware pipeline, JSON options, Swagger & startup seeding
            ├── appsettings.json                                  # Kestrel, SQL Server, JWT, AdminSeed & CORS config
            ├── appsettings.Development.json
            ├── Properties/launchSettings.json                    # HTTP launch profiles (http://localhost:5000)
            ├── Contracts/Responses/
            │   ├── ApiResponse.cs                                # Unified success wrapper
            │   └── ErrorResponse.cs                              # Unified error & FluentValidation field error wrapper
            ├── Controllers/
            │   ├── BaseApiController.cs                          # Success() & Created() response helpers
            │   ├── AuthController.cs                             # /api/auth/*
            │   ├── CategoriesController.cs                       # /api/categories/*
            │   ├── RestaurantsController.cs                      # /api/restaurants/*
            │   ├── FoodsController.cs                            # /api/foods/*
            │   ├── OrdersController.cs                           # /api/orders/*
            │   ├── UsersController.cs                            # /api/users/*
            │   ├── AddressesController.cs                        # /api/addresses/*
            │   ├── NotificationsController.cs                    # /api/notifications/*
            │   └── AdminAnalyticsController.cs                   # /api/admin/dashboard-stats
            ├── Extensions/
            │   ├── CorsExtensions.cs                             # Dynamic localhost/127.0.0.1 & allowed-origins policy
            │   └── SwaggerExtensions.cs                          # Swagger OpenAPI + Bearer auth definition
            ├── Filters/
            │   └── ValidationFilter.cs                           # Automatic FluentValidation pipeline filter
            └── Middleware/
                └── GlobalExceptionHandlingMiddleware.cs          # Centralized exception mapping & client cancellation guard
```

### Dependency Flow
`FoodRun.API` → `FoodRun.Application` & `FoodRun.Infrastructure` → `FoodRun.Domain`

---

## 2. Key Technical Features

* **Unified Response & Error Handling:**
  * All successful endpoints inherit [`BaseApiController`](FoodRun/src/FoodRun.API/Controllers/BaseApiController.cs) and return `ApiResponse<T>` (`{ success: true, message, data }`).
  * [`GlobalExceptionHandlingMiddleware`](FoodRun/src/FoodRun.API/Middleware/GlobalExceptionHandlingMiddleware.cs) maps exceptions centrally (`400`, `401`, `403`, `404`, `409`, `500`), logs unexpected errors internally without leaking stack traces in production, and handles client disconnections (`OperationCanceledException` when `RequestAborted.IsCancellationRequested`).
  * [`ValidationFilter`](FoodRun/src/FoodRun.API/Filters/ValidationFilter.cs) + `InvalidModelStateResponseFactory` return field-level FluentValidation errors in `ErrorResponse`.
* **JSON Serialization:** CamelCase property naming, null omission (`WhenWritingNull`), and string enum serialization (`JsonStringEnumConverter`) for `OrderStatus` and `PaymentMethod`.
* **Authentication & Security:**
  * Roles defined in `AppRoles`: `Admin`, `Customer`, `Courier`.
  * Identity password policy: minimum length `6`, requires at least one digit and one lowercase letter; unique email enforced.
  * JWT Bearer validation with `ClockSkew = TimeSpan.Zero`.
* **Dynamic CORS:** [`CorsExtensions`](FoodRun/src/FoodRun.API/Extensions/CorsExtensions.cs) permits configured origins in `appsettings.json` as well as any `localhost` or `127.0.0.1` origin during local development.

---

## 3. Configuration (`appsettings.json`)

Default configuration in [`appsettings.json`](FoodRun/src/FoodRun.API/appsettings.json):

* **`Kestrel.Endpoints.Http.Url`:** `http://localhost:5000`
* **`ConnectionStrings.DefaultConnection`:** `Server=.;Database=FoodRun;Integrated Security=True;TrustServerCertificate=True;`
* **`JwtSettings`:** `Secret`, `Issuer` (`FoodRun`), `Audience` (`FoodRunClient`), `ExpiryInMinutes` (`1440`)
* **`AdminSeed` & `Cors.AllowedOrigins`**

---

## 4. Build, Database & Run Commands

### Prerequisites
* [.NET 10 SDK](https://dotnet.microsoft.com/)
* SQL Server (accessible via `DefaultConnection`)

### Build the Solution
```bash
dotnet restore backend/FoodRun/FoodRun.sln
dotnet build backend/FoodRun/FoodRun.sln
```

### Apply EF Core Migrations (Optional — First Setup)
```bash
dotnet ef database update --project backend/FoodRun/src/FoodRun.Infrastructure --startup-project backend/FoodRun/src/FoodRun.API
```

### Run the API Server
```bash
dotnet run --project backend/FoodRun/src/FoodRun.API
```

* **API Base URL:** `http://localhost:5000/api`
* **Swagger UI (Development):** `http://localhost:5000/swagger`

---

## 5. Automatic Data Seeding

On startup, `Program.cs` executes `FoodRunDataSeeder.SeedAllAsync()` to populate roles, categories, restaurants, dishes, sample addresses, sample orders, notifications, and three test accounts (skipped if data already exists):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@foodrun.com` | `Admin@FoodRun123!` |
| **Customer** | `customer@foodrun.com` | `Customer@123` |
| **Courier** | `courier@foodrun.com` | `Courier@123` |

---

## 6. Controllers Overview

| Controller | Base Route | Responsibilities |
| :--- | :--- | :--- |
| `AuthController` | `/api/auth` | Login, register, current user (`/me`), logout |
| `CategoriesController` | `/api/categories` | Category listing (ID/slug lookup) & Admin CRUD |
| `RestaurantsController` | `/api/restaurants` | Filtered restaurant catalog (ID/slug lookup with menu foods) & Admin CRUD |
| `FoodsController` | `/api/foods` | Filtered dish catalog (ID/slug lookup) & Admin CRUD |
| `OrdersController` | `/api/orders` | Order creation, ID & order-number tracking, role-based listing, Admin/Courier status updates |
| `UsersController` | `/api/users` | User profile view/edit, Admin directory listing, Admin role updates (`PUT /{id}/role`) |
| `AddressesController` | `/api/addresses` | Authenticated user address management |
| `NotificationsController` | `/api/notifications` | Notifications list, unread counter, single & batch mark-as-read |
| `AdminAnalyticsController` | `/api/admin` | Admin KPI dashboard metrics (`/dashboard-stats`) |

For complete request/response schemas and query parameters, see [**API_ENDPOINTS.md**](../API_ENDPOINTS.md).
