# FoodRun — Premium Food Delivery Platform (Frontend Demo Mode)

**FoodRun** is a luxury food delivery web application built with a custom dark aesthetic, a modular Vanilla JavaScript (ES Modules) architecture, a centralized Fetch-based data access layer, and a comprehensive Admin Control Center.

The visual direction preserves a midnight navy and charcoal dark theme (`#0E1420`, `#161F30`, `#1D283E`, `#202C44`) with vibrant coral accents (`#FF7043`), subtle burgundy undertones, rich typography, and fluid micro-animations.

---

## 1. Technology Stack

* **Structure:** Semantic HTML5
* **Styling:** Custom CSS3 with design tokens (`variables.css`, `style.css`, `components.css`, `admin.css`, `responsive.css`) + Bootstrap 5 utility grid
* **Client Logic:** Native Vanilla JavaScript (ES Modules)
* **Data Architecture:** Centralized API client (`api-client.js`) and configuration (`app-config.js`) supporting **Demo Mode** (read-only JSON seed + `localStorage` demo mutation layer) and **API Mode** (future PHP REST API)
* **Icons & Typography:** Inline SVG symbols + Google Font (*Plus Jakarta Sans*)
* **Dependencies:** Zero frontend frameworks (No React, Vue, Angular, Next.js, or Tailwind CSS).

---

## 2. Project Directory Structure

```text
FoodRun/
│
├── frontend/
│   ├── index.html                         # Customer Homepage & Food Discovery
│   │
│   ├── pages/
│   │   ├── demo.html                      # Comprehensive Demo Hub & Navigation Directory
│   │   │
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
│   │   │   ├── payment.html               # Simulated Payment Method (Step 2)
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
│   │       ├── restaurants.html           # Partner Kitchens & Hours Manager
│   │       ├── users.html                 # Accounts Directory & Role Inspection
│   │       └── settings.html              # Admin Platform Settings & API Gateway Config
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
│   │   │   ├── app-config.js              # Centralized application configuration (demo vs api)
│   │   │   └── api-config.js              # Backward-compatible re-export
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
│   │   │   ├── demo-badge.js              # Universal Demo Mode indicator & Quick Navigator
│   │   │   ├── navbar.js                  # Shared customer navbar with live cart badge
│   │   │   ├── footer.js                  # Shared customer brand footer
│   │   │   ├── admin-layout.js            # Shared unified admin sidebar & topbar
│   │   │   ├── admin-bar.js               # Sticky in-context admin bar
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
├── backend/                               # Reserved for future PHP REST API
└── README.md
```

---

## 3. How to Run the Frontend Locally

Because modern web browsers enforce strict security when loading JavaScript ES Modules (`import/export`) and Fetch API requests (`fetch('data/foods.json')`), opening HTML files directly using `file:///` URLs will be blocked by CORS policies.

**Always serve the frontend over HTTP/HTTPS using a local static server:**

### Option A: Using Node.js (Recommended)
From the project root:
```bash
npx serve frontend
```
Then open: **`http://localhost:3000`** in your browser.

### Option B: Using Python
From the project root:
```bash
python -m http.server 3000 --directory frontend
```
Then open: **`http://localhost:3000`** in your browser.

### Option C: Using VS Code Live Server
1. Open the project folder in Visual Studio Code.
2. Right-click `frontend/index.html` and choose **"Open with Live Server"**.

---

## 4. How to Deploy to Static Hosting

The FoodRun frontend is 100% self-contained and prepared for deployment to static web hosts without requiring PHP or MySQL:

1. **GitHub Pages:**
   * Push the repository to GitHub.
   * Go to **Settings > Pages**.
   * Under **Build and deployment > Source**, select **Deploy from a branch** and point to `/frontend` or root.
2. **Vercel / Netlify / Cloudflare Pages:**
   * Link your repository.
   * Set root directory to `frontend/` (or leave default).
   * No build command required (Output directory: `.`).
3. **Apache / Nginx / Shared Hosting:**
   * Upload the contents of the `frontend/` directory to your web root (`public_html/` or `/var/www/html/`).
   * Ensure standard MIME types for `.js` (`application/javascript`) and `.json` (`application/json`) are active.

---

## 5. How to Enable Demo Mode

Demo Mode is the **default operational mode** for the hosted presentation.

### Centralized Configuration (`frontend/js/config/app-config.js`)
```javascript
const APP_CONFIG = {
  MODE: "demo", // 'demo' = mock JSON + localStorage; 'api' = future PHP REST API
  API_BASE_URL: "http://localhost/foodrun-api/api"
};
```

### Runtime Mode Switcher:
You can switch modes dynamically at any time without editing code:
1. Click the floating **`[⚡ DEMO MODE | Mock Data ▾]`** pill in the lower-left corner of any page.
2. Click **"Switch to API Mode"** or **"Switch to Demo Mode"**.
3. Or navigate to **Admin Settings** (`pages/admin/settings.html`) to toggle the radio button and configure your PHP API Base URL.

---

## 6. How to Access All Demo Pages

FoodRun provides convenient, one-click access to all 25 customer and admin pages:

### Method 1: The Interactive Demo Control Center
Click the floating **`[⚡ DEMO MODE | Mock Data ▾]`** badge in the bottom-left corner of any page. This opens the Demo Control Center overlay featuring:
* Current mode indicator (`demo` vs `api`).
* 1-Click persona switchers (Admin, Customer, Guest).
* Complete quick-jump links to all 25 pages.
* "Reset Demo Data" button.

### Method 2: The Standalone Demo Hub (`pages/demo.html`)
Navigate to **`http://localhost:3000/pages/demo.html`** (or click **"⚡ Demo Hub"** in the navigation bar).
This dedicated presentation dashboard groups all pages into 4 functional flows:
1. **Discovery & Menus:** Home, Kitchens, Kitchen Details, Food Search, Dish Customization.
2. **Order & Checkout:** Shopping Bag, Checkout Step 1 (Address), Checkout Step 2 (Demo Payment), Order Receipt, Live Radar Tracker.
3. **Account & Portal:** Profile & Editing, Orders History, Saved Places, Favorites/Wishlist, Notifications, Sign In, Registration, Password Recovery.
4. **Admin Operations:** Dashboard KPIs, Product Inventory, Add/Edit Dish, Category Manager, Live Orders Dispatch, Partner Kitchens, User Management, Admin Platform Settings.

---

## 7. How Mock Data and LocalStorage Work

* **Read-Only Static Source:** The JSON files in `frontend/data/` (`foods.json`, `restaurants.json`, `orders.json`, `users.json`, etc.) serve as pristine initial seeds.
* **Client Mutation Layer:** When an action occurs (e.g., adding a dish in the admin product form, updating an order status from "Pending" to "Out for Delivery", bookmarking a dish, or adding a delivery address), mutations are stored in browser `localStorage` under namespaced keys (`foodrun_products`, `foodrun_orders`, `foodrun_restaurants`, `foodrun_categories`, `user_addresses_*`, `foodrun_settings`).
* **Service-Level Merging:** When any page queries data through `foodService`, `orderService`, or `restaurantService`, the service automatically loads the static JSON data and layers local demo mutations on top. Changes made in the Admin Portal are immediately visible on Customer pages during the session!
* **Resetting Demo Data:** Click **"Reset Demo Data"** in the Demo Hub or Admin Settings to purge temporary mutations and revert all datasets back to their pristine JSON seed.

---

## 8. Known Demo Limitations

* **Client-Side Scope:** Demo state is stored in your current browser's `localStorage`. Changes do not synchronize across separate computers or mobile devices.
* **Simulated Payments:** The payment step is a UX demonstration. No payment gateway charges or card tokenizations occur.
* **Simulated Sessions:** Demo authentication stores the active user identity in `localStorage`. It simulates role-based UI states for presentation purposes and does not provide cryptographic security.

---

## 9. How to Switch to the Future PHP REST API

When the PHP REST backend is ready:

### Step 1: Update Configuration
Open `frontend/js/config/app-config.js` (or use the Admin Settings page at `pages/admin/settings.html`):
```javascript
export const APP_CONFIG = {
  // 1. Change MODE to 'api'
  MODE: 'api',

  // 2. Set your PHP server URL
  API_BASE_URL: 'http://localhost/foodrun-api/api'
};
```

### Step 2: Architecture Flow in API Mode
* In `api` mode, `apiClient` routes all requests to `${API_BASE_URL}${endpoint}` using HTTP `GET`, `POST`, `PUT`, `DELETE`.
* If a session token exists in `localStorage` (`foodrun_auth_token`), it is automatically attached as an `Authorization: Bearer <token>` header on every request.
* All page components (`foodService`, `orderService`, `authService`, etc.) remain identical because all data access is already abstracted through the centralized service layer.

---

## 10. Security Notice & Admin Dashboard Access Control Warning

> [!WARNING]
> **DEMONSTRATION ACCESS NOTICE**
> In Frontend Demo Mode, the Admin Control Center is intentionally accessible without requiring server-side authentication so evaluators can inspect all management capabilities.
> 
> Client-side role checks in `localStorage` **do not constitute real security or authorization**.
> 
> When switching to API Mode, the future PHP REST backend must enforce:
> 1. Cryptographically verified sessions (e.g., HTTP-only JWT cookies or server sessions).
> 2. Strict Role-Based Access Control (RBAC) on all administrative endpoints (`/admin/*`).
> 3. Server-side request sanitization, data validation, and parameter binding.
> 4. Secure HTTPS transport for all API traffic.

---

## 11. Demo Personas & Testing Credentials

Use these pre-configured personas to demonstrate role-specific features:

| Persona | Email | Password | Role & Permissions |
| :--- | :--- | :--- | :--- |
| **Demo Administrator** | `admin@gmail.com` | `Admin@123` | Full access to Admin Dashboard, Product Form, Categories, Orders Dispatch, Kitchens, and Settings |
| **Demo Customer** | `elena.rostova@example.com` | `Customer@123` | Saved places, pre-populated order history, active radar delivery tracking, wishlist |
| **Anonymous Guest** | *None* | *None* | Public discovery, food search, menu browsing, order bag |

* **Discount Promo Code:** Enter **`FOODRUN20`** in the Shopping Bag (`pages/cart/index.html`) to test a 20% order discount.
