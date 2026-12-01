# FoodRun — Frontend Client (`HTML5 / CSS3 / ES Modules`)

A decoupled, zero-build, zero-dependency **Vanilla JavaScript (ES Modules)** web client for **FoodRun**, styled in a Midnight Navy & Coral dark design system and wired directly to the **ASP.NET Core 10** backend.

---

## 1. Design System & Styling (`css/`)

| File | Responsibility |
| :--- | :--- |
| [`css/variables.css`](css/variables.css) | Color tokens (`#0E1420`, `#161F30`, `#1D283E`, `#FF7043`), spacing, radii, shadows & typography (*Plus Jakarta Sans*) |
| [`css/style.css`](css/style.css) | Global layout, hero search, category scroll bar, dish cards, wishlist heart button & cart drawer |
| [`css/components.css`](css/components.css) | Shared cards, forms, buttons, status pills, badges, dialogs & tables |
| [`css/admin.css`](css/admin.css) | Admin sidebar, topbar, KPI dashboard grid & management tables |
| [`css/responsive.css`](css/responsive.css) | Responsive breakpoints across desktop, tablet, and mobile viewports |

---

## 2. Frontend Directory Structure

```text
frontend/
├── README.md                                     # Frontend guide & module documentation
├── BACKEND_INTEGRATION.md                        # Frontend-to-API contract & payload mapping
├── index.html                                    # Homepage (dynamic categories, popular dishes & cart drawer)
│
├── assets/
│   └── images/                                   # Culinary dish, category & restaurant images
│
├── css/
│   ├── variables.css                             # Design tokens
│   ├── style.css                                 # Core layout & cards
│   ├── components.css                            # Shared UI primitives
│   ├── admin.css                                 # Admin Portal styles
│   └── responsive.css                            # Responsive rules
│
├── js/
│   ├── main.js                                   # Homepage initialization, category tabs, cart drawer & dish loading
│   ├── config/
│   │   ├── api-config.js                         # Centralized API_BASE_URL & endpoint map
│   │   └── app-config.js                         # Backward-compatible re-export
│   ├── services/
│   │   ├── api-client.js                         # Fetch client (JWT header, ApiResponse unwrap, ErrorResponse parser)
│   │   ├── auth-service.js                       # Login, register, session persistence & normalizeUser()
│   │   ├── category-service.js                   # /api/categories CRUD & normalizeCategory()
│   │   ├── restaurant-service.js                 # /api/restaurants queries, details & Admin CRUD
│   │   ├── food-service.js                       # /api/foods filtering, details & Admin CRUD
│   │   ├── order-service.js                      # /api/orders checkout, ID/number lookup, status & KPI stats
│   │   ├── user-service.js                       # Profile, Admin role updates, addresses & notifications
│   │   └── cart-service.js                       # localStorage shopping bag, totals & FOODRUN20 promo engine
│   ├── components/
│   │   ├── navbar.js                             # Customer top navigation with cart badge & role SVG avatar
│   │   ├── footer.js                             # Shared footer
│   │   ├── admin-layout.js                       # Admin sidebar, topbar, logout & role authorization guard
│   │   ├── admin-bar.js                          # Floating admin quick-access bar
│   │   └── toast.js                              # Toast feedback alerts
│   └── utils/
│       ├── helpers.js                            # resolvePath(), query params, debounce() & getAvatarHtml()
│       ├── formatters.js                         # Currency, dates & OrderStatus pill mapping
│       ├── storage.js                            # Safe JSON localStorage wrapper (foodrun_ prefix)
│       └── wishlist.js                           # Shared favorites toggle & storage utility
│
└── pages/
    ├── auth/
    │   ├── login.html                            # Sign in with password Show/Hide eye toggle
    │   ├── register.html                         # Sign up with Confirm Password, regex validation & eye toggles
    │   └── forgot-password.html                  # Password recovery page
    ├── restaurants/
    │   ├── index.html                            # Kitchen directory, dynamic cuisine pills & sorting
    │   └── details.html                          # Kitchen info & embedded menu ordering + wishlist toggle
    ├── food/
    │   ├── details.html                          # Dish detail page (ingredients, calories, cart & wishlist)
    │   └── search.html                           # Live search across dishes and kitchens
    ├── cart/
    │   └── index.html                            # Shopping bag, promo code & live cost summary
    ├── checkout/
    │   ├── index.html                            # Step 1: Saved/new delivery address form
    │   ├── payment.html                          # Step 2: PaymentMethod (Card, Online, CashOnDelivery)
    │   └── confirmation.html                     # Receipt confirmation & tracking link
    ├── account/
    │   ├── profile.html                          # Account details, stats & CSS/SVG default avatar
    │   ├── orders.html                           # Order history, status filter & one-click reorder
    │   ├── order-tracking.html                   # Live delivery tracker & role-aware refresh/stage advance
    │   ├── addresses.html                        # Saved delivery addresses CRUD
    │   ├── wishlist.html                         # Saved culinary favorites page
    │   └── notifications.html                    # Alerts center (click-to-read & mark all read)
    └── admin/
        ├── index.html                            # Admin KPI Dashboard
        ├── categories.html                       # Category CRUD modal
        ├── restaurants.html                      # Kitchen CRUD, open/closed & featured toggles
        ├── products.html                         # Dishes table & availability toggle
        ├── product-form.html                     # Add / Edit dish form
        ├── orders.html                           # Live order feed, status selector & detail modal
        └── users.html                            # User directory, SVG avatars & Admin role assignment
```

---

## 3. Running Locally

Because the application uses native ES Modules (`<script type="module">`), serve `frontend/` over HTTP rather than opening `index.html` via `file://`:

```bash
# Using Node.js
npx serve frontend

# Or using Python
python -m http.server 3000 --directory frontend
```

Open **`http://localhost:3000`** with `FoodRun.API` running at `http://localhost:5000`.

---

## 4. Related Documentation

* [Project Root README](../README.md)
* [Backend REST API Guide](../backend/README.md)
* [Complete REST API Specification](../API_ENDPOINTS.md)
* [Frontend–Backend Integration Guide](BACKEND_INTEGRATION.md)
