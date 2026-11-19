# FoodRun — Premium Food Delivery Platform

**FoodRun** is a luxury food delivery web application built with a custom dark aesthetic, a modular Vanilla JavaScript (ES Modules) architecture, a centralized REST API client layer, and an Administrative Control Center.

The visual direction preserves a midnight navy and charcoal dark theme (`#0E1420`, `#161F30`, `#1D283E`, `#202C44`) with vibrant coral accents (`#FF7043`), subtle burgundy undertones, rich typography, and fluid micro-animations.

---

## 1. Technology Stack

* **Frontend Structure:** Semantic HTML5
* **Frontend Styling:** Custom CSS3 with design tokens (`variables.css`, `style.css`, `components.css`, `admin.css`, `responsive.css`)
* **Client Logic:** Native Vanilla JavaScript (ES Modules, zero dependencies, no heavy frameworks)
* **API Client Architecture:** Centralized Fetch-based REST client (`api-client.js`) with automatic JWT Bearer token authentication
* **Backend Ready:** Prepared to connect with any REST API (Node.js/Express, PHP/Laravel, Python/FastAPI/Django, ASP.NET Core, Go)
* **Icons & Typography:** Inline SVG symbols + Google Font (*Plus Jakarta Sans*)

---

## 2. Project Directory Structure

```text
FoodRun/
│
├── frontend/                              # Frontend Web Client
│   ├── index.html                         # Customer Homepage & Food Discovery
│   │
│   ├── pages/
│   │   ├── restaurants/
│   │   │   ├── index.html                 # Kitchen Directory & Cuisine Filtering
│   │   │   └── details.html               # Restaurant Menu & Kitchen Details
│   │   │
│   │   ├── food/
│   │   │   ├── details.html               # Dish Detail & Customization
│   │   │   └── search.html                # Live Search for Dishes & Kitchens
│   │   │
│   │   ├── cart/
│   │   │   └── index.html                 # Shopping Bag & Order Subtotal
│   │   │
│   │   ├── checkout/
│   │   │   ├── index.html                 # Delivery Address & Contact (Step 1)
│   │   │   ├── payment.html               # Payment Method Selection (Step 2)
│   │   │   └── confirmation.html          # Order Success Receipt & Tracking
│   │   │
│   │   ├── auth/
│   │   │   ├── login.html                 # Sign In
│   │   │   ├── register.html              # Account Registration Form
│   │   │   └── forgot-password.html       # Password Recovery
│   │   │
│   │   ├── account/
│   │   │   ├── profile.html               # User Profile & Preferences
│   │   │   ├── orders.html                # Order History & Reordering
│   │   │   ├── order-tracking.html        # Real-Time Radar Tracker with Stepper
│   │   │   ├── addresses.html             # Saved Delivery Places Manager
│   │   │   ├── wishlist.html              # Saved Culinary Favorites
│   │   │   └── notifications.html         # Alerts & Dispatch Updates
│   │   │
│   │   └── admin/
│   │       ├── index.html                 # Operations KPI Dashboard
│   │       ├── products.html              # Menu Inventory & Availability Manager
│   │       ├── product-form.html          # Add / Edit Dish Form
│   │       ├── categories.html            # Category Manager
│   │       ├── orders.html                # Orders Dispatch with Live Status Dropdown
│   │       ├── restaurants.html           # Partner Kitchens & Hours Manager
│   │       └── users.html                 # Accounts Directory & Role Inspection
│   │
│   ├── assets/
│   │   └── images/                        # Photography (dishes, kitchens, avatars)
│   │
│   ├── css/
│   │   ├── variables.css                  # Approved Midnight Navy & Coral Design Tokens
│   │   ├── style.css                      # Global Layout & Core Styles
│   │   ├── components.css                 # Status Pills, Buttons, Badges, Tables, Forms
│   │   ├── admin.css                      # Admin Sidebar, Topbar, KPI Cards & Controls
│   │   └── responsive.css                 # Fluid Breakpoints (Desktop, Tablet, Mobile)
│   │
│   └── js/
│       ├── main.js                        # Homepage interactions & cart drawer sync
│       │
│       ├── config/
│       │   ├── api-config.js              # Centralized REST API configuration
│       │   └── app-config.js              # Backward-compatible re-export
│       │
│       ├── services/
│       │   ├── api-client.js              # Centralized Fetch REST client & error handling
│       │   ├── food-service.js            # Dishes API communication
│       │   ├── restaurant-service.js      # Kitchens API communication
│       │   ├── category-service.js        # Categories API communication
│       │   ├── cart-service.js            # Cart calculations & localStorage bag
│       │   ├── order-service.js           # Order placement & fulfillment API
│       │   ├── user-service.js            # Profiles, addresses & notifications API
│       │   └── auth-service.js            # JWT login, registration & session API
│       │
│       ├── components/
│       │   ├── navbar.js                  # Shared customer navbar with live cart badge
│       │   ├── footer.js                  # Shared customer brand footer
│       │   ├── admin-layout.js            # Shared unified admin sidebar & topbar
│       │   ├── admin-bar.js               # Sticky in-context admin shortcut bar
│       │   └── toast.js                   # Notification toast system
│       │
│       └── utils/
│           ├── helpers.js                 # Automatic depth path resolution & query params
│           ├── formatters.js              # Currency, dates & status pill styles
│           └── storage.js                 # Safe localStorage state manager
│
├── backend/                               # Backend Server & API Resources
│   ├── seed-data/                         # Complete initial JSON datasets for database seeding
│   │   ├── foods.json
│   │   ├── restaurants.json
│   │   ├── categories.json
│   │   ├── users.json
│   │   ├── orders.json
│   │   ├── addresses.json
│   │   ├── reviews.json
│   │   ├── notifications.json
│   │   └── dashboard-stats.json
│   │
│   ├── API_SPECIFICATION.md               # Complete REST API routes, schemas & SQL schema
│   └── .env.example                       # Sample environment configuration
│
└── README.md
```

---

## 3. How to Run the Frontend Locally

Always serve the frontend over HTTP/HTTPS using a local static server:

```bash
# Using Node.js
npx serve frontend

# Or using Python
python -m http.server 3000 --directory frontend
```
Then open: **`http://localhost:3000`** in your browser.

---

## 4. Connecting Your Real Backend REST API

### Step 1: Configure Backend URL
In [`frontend/js/config/api-config.js`](frontend/js/config/api-config.js), update `DEFAULT_API_URL` to match your server's host and port:
```javascript
const DEFAULT_API_URL = 'http://localhost:5000/api';
```
Or set it dynamically in the browser console:
```javascript
APP_CONFIG.setApiUrl('http://localhost:8000/api');
```

### Step 2: Implement the REST Endpoints
Refer to [`backend/API_SPECIFICATION.md`](backend/API_SPECIFICATION.md) for full details on each endpoint, request/response bodies, query parameters, and error formats.

### Step 3: Seed Your Database
Use the curated datasets in [`backend/seed-data/`](backend/seed-data/) to populate your database with initial dishes, kitchens, categories, and test user accounts.
