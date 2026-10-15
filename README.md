# FoodRun — Premium Food Delivery Platform

**FoodRun** is a food delivery web application built with a custom dark aesthetic, a modular Vanilla JavaScript (ES Modules) architecture, a Fetch-based data access layer, and an operational Admin Control Center.

The visual direction preserves a midnight navy and charcoal dark theme (`#0E1420`, `#161F30`, `#1D283E`, `#202C44`) with vibrant coral accents (`#FF7043`), subtle burgundy undertones, rich typography, and fluid micro-animations.

---

## 1. Technology Stack

* **Structure:** Semantic HTML5
* **Styling:** Custom CSS3 with design tokens (`variables.css`, `style.css`, `components.css`, `admin.css`, `responsive.css`)
* **Client Logic:** Native Vanilla JavaScript (ES Modules)
* **Data Layer:** Centralized Fetch API client with read-only JSON mock data & local demo state mutation layer
* **Icons & Typography:** Inline SVG symbols + Google Font (*Plus Jakarta Sans*)
* **Dependencies:** Zero external frameworks (No React, Vue, Angular, Next.js, or Tailwind CSS).

---

## 2. Project Directory Structure

```text
FoodRun/
│
├── frontend/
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
│   │   │   └── index.html                 # Shopping Bag & Coupon Engine (FOODRUN20)
│   │   │
│   │   ├── checkout/
│   │   │   ├── index.html                 # Delivery Address & Contact (Step 1)
│   │   │   ├── payment.html               # Payment Method Simulation (Step 2)
│   │   │   └── confirmation.html          # Order Success Receipt & Courier Info
│   │   │
│   │   ├── auth/
│   │   │   ├── login.html                 # Sign In (Demo Customer/Admin Quick-Fills)
│   │   │   ├── register.html              # Demo Registration Form
│   │   │   └── forgot-password.html       # Simulated Password Recovery
│   │   │
│   │   ├── account/
│   │   │   ├── profile.html               # Profile Overview & Edit Details
│   │   │   ├── orders.html                # Customer Order History & Reordering
│   │   │   ├── order-tracking.html        # Real-Time Radar Tracker with Stepper
│   │   │   ├── addresses.html             # Saved Places Manager
│   │   │   ├── wishlist.html              # Saved Culinary Favorites
│   │   │   └── notifications.html         # Alerts & Dispatch Updates
│   │   │
│   │   └── admin/
│   │       ├── index.html                 # Operations KPI Dashboard
│   │       ├── products.html              # Menu Inventory & Availability Manager
│   │       ├── product-form.html          # Add / Edit Dish Form with Validation
│   │       ├── categories.html            # Category Manager
│   │       ├── orders.html                # Orders Dispatch with Live Status Dropdown
│   │       ├── users.html                 # Accounts Directory & Role Inspection
│   │       └── restaurants.html           # Partner Kitchens & Hours Manager
│   │
│   ├── assets/
│   │   └── images/                        # High-quality photography (dishes, kitchens, avatars)
│   │
│   ├── css/
│   │   ├── variables.css                  # Approved Midnight Navy & Coral Design Tokens
│   │   ├── style.css                      # Global Layout & Core Styles
│   │   ├── components.css                 # Status Pills, Buttons, Badges, Tables, Forms
│   │   ├── admin.css                      # Admin Sidebar, Topbar, KPI Cards & Controls
│   │   └── responsive.css                 # Fluid Breakpoints (Desktop, Tablet, Mobile)
│   │
│   ├── js/
│   │   ├── main.js                        # Homepage interactions & cart drawer sync
│   │   │
│   │   ├── config/
│   │   │   └── api-config.js              # Switching mechanism (mock JSON vs REST API)
│   │   │
│   │   ├── services/
│   │   │   ├── api-client.js              # Centralized Fetch wrapper & error handling
│   │   │   ├── food-service.js            # Dishes data, search & demo mutations
│   │   │   ├── restaurant-service.js      # Kitchens filtering, sorting & CRUD
│   │   │   ├── category-service.js        # Category classifications & dependency checks
│   │   │   ├── cart-service.js            # Cart calculations, discounts & event bus
│   │   │   ├── order-service.js           # Order placement, status tracking & stats
│   │   │   ├── user-service.js            # Profiles, addresses & notifications
│   │   │   └── auth-service.js            # Client-side demo session management
│   │   │
│   │   ├── components/
│   │   │   ├── navbar.js                  # Shared customer navbar with live cart badge
│   │   │   ├── footer.js                  # Shared customer brand footer
│   │   │   ├── admin-layout.js            # Shared unified admin sidebar & topbar
│   │   │   └── toast.js                   # Accessible notification toast system
│   │   │
│   │   └── utils/
│   │       ├── helpers.js                 # Automatic depth path resolution & debouncing
│   │       ├── formatters.js              # Currency, dates & status pill styles
│   │       └── storage.js                 # Safe localStorage state manager
│   │
│   └── data/                              # Read-Only Initial Mock Datasets
│       ├── foods.json
│       ├── restaurants.json
│       ├── categories.json
│       ├── users.json
│       ├── orders.json
│       ├── addresses.json
│       ├── reviews.json
│       ├── notifications.json
│       └── dashboard-stats.json
│
├── backend/                               # Reserved for future backend REST API
└── README.md
```

---

## 3. How to Run the Frontend Locally

Because modern browsers enforce strict CORS and file-protocol security when using JavaScript ES Modules (`import/export`) and the Fetch API (`fetch('data/foods.json')`), opening HTML files directly via `file:///` URLs will be blocked by your browser.

Always serve the project using a local static HTTP server:

### Option A: Using Node.js (Recommended)
From the project directory:
```bash
npx serve frontend
# Or with Python:
python -m http.server 3000 --directory frontend
```
Then open: **`http://localhost:3000`** in your browser.

### Option B: Using VS Code Live Server
1. Open the project folder in Visual Studio Code.
2. Right-click `frontend/index.html` and choose **"Open with Live Server"**.

---

## 4. Data Access Layer & Future REST API Switching

Every page communicates through a dedicated service layer rather than calling `fetch()` directly against JSON files.

### Configuration (`frontend/js/config/api-config.js`)
```javascript
export const apiConfig = {
  // Switch between 'mock' and 'rest'
  dataSource: 'mock',

  // Base URL for future backend API
  apiBaseUrl: 'http://localhost:5000/api',

  // Mock relative endpoints
  mockEndpoints: {
    foods: 'data/foods.json',
    restaurants: 'data/restaurants.json',
    // ...
  },

  // Future REST endpoint mappings
  restEndpoints: {
    foods: '/foods',
    restaurants: '/restaurants',
    // ...
  }
};
```

### Switching to a Real Backend:
1. Update `dataSource: 'rest'` in `api-config.js`.
2. Configure your server URL in `apiBaseUrl`.
3. The services (`foodService`, `restaurantService`, `orderService`, etc.) remain unchanged.

---

## 5. Local Storage Demo State & Limitations

* **Read-Only Static Source:** The JSON files inside `frontend/data/` serve as the read-only initial seed.
* **Client Mutations:** When adding products, updating order statuses, or saving addresses in the demo, mutations are stored in `localStorage` under keys like `demo_products`, `demo_orders`, `demo_restaurants`, `user_profile_user-1`.
* **Synchronized State:** The service layer merges local demo mutations on top of the static datasets, ensuring admin updates immediately reflect on customer pages during a session.
* **Important Notice:** This is a frontend architectural demonstration. Permanent data storage, real payment processing, and cryptographically secure authentication require a dedicated backend server.

---

## 6. Demo Accounts & Testing

To test role-based behavior:
* **Demo Customer:** `elena.rostova@example.com` (Password: `Customer@123`)
* **Demo Administrator:** `admin@gmail.com` (Password: `Admin@123`)
* Click the quick-fill buttons on the [Sign In Page](frontend/pages/auth/login.html) to toggle between Customer and Admin instantly.
* Coupon code for testing discounts: **`FOODRUN20`** (20% off your order).
