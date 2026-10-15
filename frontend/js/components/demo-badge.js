/**
 * FoodRun — Universal Demo Mode Indicator & Presentation Quick Navigator
 * 
 * Renders a clearly labeled Demo Mode indicator badge across all customer and admin pages.
 * Clicking the badge opens an interactive Demo Navigator modal allowing presenters to:
 * 1. Instantly see current mode (Demo Mock Data vs PHP REST API).
 * 2. Switch personas in 1-click (Demo Admin vs Demo Customer vs Guest).
 * 3. Quick-jump to ANY of the 25 customer and admin pages without navigating manually.
 * 4. Reset local demo state back to default seed data at any time.
 */

import { APP_CONFIG } from '../config/app-config.js';
import { resolvePath } from '../utils/helpers.js';
import { authService } from '../services/auth-service.js';

export function initDemoBadge() {
  if (document.getElementById('foodrunDemoPill')) return;

  const isDemo = APP_CONFIG.isDemo();
  const currentUser = authService.getCurrentUser();

  // Create floating Demo Pill Indicator
  const pill = document.createElement('div');
  pill.id = 'foodrunDemoPill';
  pill.setAttribute('role', 'region');
  pill.setAttribute('aria-label', 'Demo Mode Indicator');
  pill.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 20px;
    z-index: 9999;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(22, 31, 48, 0.95);
    border: 1px solid ${isDemo ? 'rgba(255, 112, 67, 0.6)' : 'rgba(52, 211, 153, 0.6)'};
    padding: 6px 14px;
    border-radius: var(--radius-full, 9999px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(8px);
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--text-primary, #F8FAFC);
    cursor: pointer;
    user-select: none;
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s;
  `;

  const dotColor = isDemo ? '#FF7043' : '#34D399';
  const modeText = isDemo ? 'DEMO MODE' : 'API MODE';
  const subText = isDemo ? 'Mock Data Active' : 'PHP REST API';

  pill.innerHTML = `
    <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${dotColor}; box-shadow: 0 0 8px ${dotColor};"></span>
    <span style="letter-spacing: 0.04em; color: ${isDemo ? '#FF8A65' : '#34D399'}; font-weight: 800;">${modeText}</span>
    <span style="opacity: 0.5;">|</span>
    <span style="color: var(--text-secondary, #94A3B8); font-weight: 500;">${subText}</span>
    <span style="font-size: 0.7rem; opacity: 0.8; margin-left: 2px;">⚡ Nav ▾</span>
  `;

  pill.addEventListener('mouseenter', () => {
    pill.style.transform = 'translateY(-2px) scale(1.02)';
  });
  pill.addEventListener('mouseleave', () => {
    pill.style.transform = 'translateY(0) scale(1)';
  });

  pill.addEventListener('click', toggleDemoModal);
  document.body.appendChild(pill);

  createDemoModal();
}

function createDemoModal() {
  if (document.getElementById('foodrunDemoModal')) return;

  const modal = document.createElement('div');
  modal.id = 'foodrunDemoModal';
  modal.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(10, 15, 26, 0.85);
    backdrop-filter: blur(6px);
    z-index: 10000;
    align-items: center;
    justify-content: center;
    padding: 16px;
  `;

  const currentUser = authService.getCurrentUser();
  const isDemo = APP_CONFIG.isDemo();

  modal.innerHTML = `
    <div style="background: var(--bg-card, #161F30); border: 1px solid var(--border-subtle, rgba(255,255,255,0.08)); border-radius: var(--radius-lg, 16px); width: 100%; max-width: 720px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.7); animation: modalIn 0.25s cubic-bezier(0.16,1,0.3,1);">
      
      <!-- Modal Header -->
      <div style="padding: 18px 24px; border-bottom: 1px solid var(--border-subtle, rgba(255,255,255,0.08)); display: flex; justify-content: space-between; align-items: center; background: var(--bg-elevated, #1D283E);">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 32px; height: 32px; border-radius: 8px; background: var(--color-accent, #FF7043); display: flex; align-items: center; justify-content: center; font-size: 1.1rem; color: #FFF;">
            ⚡
          </div>
          <div>
            <h3 style="margin: 0; font-size: 1.05rem; font-weight: 800; color: var(--text-primary, #FFF);">FoodRun Demo Control Center</h3>
            <div style="font-size: 0.76rem; color: var(--text-muted, #94A3B8);">Presentation Navigator & Mock Data Orchestrator</div>
          </div>
        </div>
        <button id="closeDemoModalBtn" type="button" aria-label="Close modal" style="background: transparent; border: none; color: var(--text-secondary, #94A3B8); font-size: 1.3rem; cursor: pointer; padding: 4px 8px; border-radius: 4px;">✕</button>
      </div>

      <!-- Modal Body (Scrollable) -->
      <div style="padding: 20px 24px; overflow-y: auto; display: flex; flex-direction: column; gap: 20px;">
        
        <!-- Environment Banner -->
        <div style="background: rgba(255, 112, 67, 0.08); border: 1px solid rgba(255, 112, 67, 0.25); border-radius: var(--radius-md, 10px); padding: 14px 18px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <div>
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--color-accent, #FF7043); text-transform: uppercase; letter-spacing: 0.04em;">
                ${isDemo ? '⚡ Hosted Demo Mode (Default)' : '🔌 Future PHP REST API Mode'}
              </div>
              <div style="font-size: 0.84rem; color: var(--text-secondary, #94A3B8); margin-top: 2px;">
                ${isDemo ? 'Using read-only static JSON seed data + browser localStorage for simulated mutations.' : 'Routing requests to configured PHP REST API: ' + APP_CONFIG.API_BASE_URL}
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button id="toggleAppModeBtn" type="button" class="btn-secondary" style="padding: 6px 12px; font-size: 0.78rem;">
                ${isDemo ? 'Switch to API Mode' : 'Switch to Demo Mode'}
              </button>
              <button id="resetDemoDataBtn" type="button" class="btn-secondary" style="padding: 6px 12px; font-size: 0.78rem; color: var(--color-danger, #F87171); border-color: rgba(248,113,113,0.3);">
                Reset Mock Data
              </button>
            </div>
          </div>
        </div>

        <!-- Demo Persona Switcher -->
        <div>
          <div style="font-size: 0.8rem; text-transform: uppercase; font-weight: 700; color: var(--text-muted, #94A3B8); margin-bottom: 8px; letter-spacing: 0.04em;">
            1-Click Demo Persona
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;">
            <button id="personaCustomerBtn" type="button" class="btn-secondary" style="padding: 10px 14px; text-align: left; display: flex; align-items: center; gap: 10px; font-size: 0.84rem;">
              <span style="font-size: 1.2rem;">👤</span>
              <div>
                <div style="font-weight: 700; color: var(--text-primary, #FFF);">Elena Rostova</div>
                <div style="font-size: 0.72rem; color: var(--text-muted, #94A3B8);">Verified Customer (user-1)</div>
              </div>
            </button>
            <button id="personaAdminBtn" type="button" class="btn-secondary" style="padding: 10px 14px; text-align: left; display: flex; align-items: center; gap: 10px; font-size: 0.84rem; border-color: rgba(255,112,67,0.3);">
              <span style="font-size: 1.2rem;">⚡</span>
              <div>
                <div style="font-weight: 700; color: var(--color-accent-highlight, #FF8A65);">Administrator</div>
                <div style="font-size: 0.72rem; color: var(--text-muted, #94A3B8);">Master Admin (admin@gmail.com)</div>
              </div>
            </button>
            <button id="personaLogoutBtn" type="button" class="btn-secondary" style="padding: 10px 14px; text-align: left; display: flex; align-items: center; gap: 10px; font-size: 0.84rem;">
              <span style="font-size: 1.2rem;">🚪</span>
              <div>
                <div style="font-weight: 700; color: var(--text-primary, #FFF);">Guest / Sign Out</div>
                <div style="font-size: 0.72rem; color: var(--text-muted, #94A3B8);">Anonymous visitor</div>
              </div>
            </button>
          </div>
        </div>

        <!-- Page Navigator Directory -->
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <div style="font-size: 0.8rem; text-transform: uppercase; font-weight: 700; color: var(--text-muted, #94A3B8); letter-spacing: 0.04em;">
              Complete Page Directory (25 Pages)
            </div>
            <a href="${resolvePath('pages/demo.html')}" style="font-size: 0.78rem; color: var(--color-accent, #FF7043); text-decoration: none; font-weight: 600;">Open Standalone Demo Hub ↗</a>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
            
            <!-- Customer Store Pages -->
            <div style="background: var(--bg-elevated, #1D283E); border: 1px solid var(--border-subtle, rgba(255,255,255,0.06)); border-radius: var(--radius-md, 10px); padding: 14px;">
              <div style="font-size: 0.82rem; font-weight: 700; color: var(--color-accent-highlight, #FF8A65); margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                <span>🛍️</span> Customer Experience (17 Pages)
              </div>
              <div style="display: flex; flex-direction: column; gap: 6px; font-size: 0.82rem;">
                <a href="${resolvePath('index.html')}" class="demo-nav-link">🏠 Homepage (Discovery & Cart)</a>
                <a href="${resolvePath('pages/restaurants/index.html')}" class="demo-nav-link">🏪 Kitchens Directory</a>
                <a href="${resolvePath('pages/restaurants/details.html')}?id=rest-1" class="demo-nav-link">🍽️ Kitchen Menu Details</a>
                <a href="${resolvePath('pages/food/search.html')}" class="demo-nav-link">🔍 Dish & Kitchen Search</a>
                <a href="${resolvePath('pages/food/details.html')}?id=dish-1" class="demo-nav-link">🍲 Dish Detail & Customization</a>
                <a href="${resolvePath('pages/cart/index.html')}" class="demo-nav-link">🛒 Order Bag (Coupon: FOODRUN20)</a>
                <a href="${resolvePath('pages/checkout/index.html')}" class="demo-nav-link">📦 Checkout Step 1: Address</a>
                <a href="${resolvePath('pages/checkout/payment.html')}" class="demo-nav-link">💳 Checkout Step 2: Demo Payment</a>
                <a href="${resolvePath('pages/checkout/confirmation.html')}" class="demo-nav-link">🧾 Order Confirmation Receipt</a>
                <a href="${resolvePath('pages/account/order-tracking.html')}" class="demo-nav-link">📍 Real-Time Radar Order Tracker</a>
                <a href="${resolvePath('pages/account/profile.html')}" class="demo-nav-link">👤 My Account & Profile Edit</a>
                <a href="${resolvePath('pages/account/orders.html')}" class="demo-nav-link">📜 Order History</a>
                <a href="${resolvePath('pages/account/addresses.html')}" class="demo-nav-link">📌 Saved Delivery Places</a>
                <a href="${resolvePath('pages/account/wishlist.html')}" class="demo-nav-link">❤️ Wishlist & Culinary Favorites</a>
                <a href="${resolvePath('pages/account/notifications.html')}" class="demo-nav-link">🔔 Notifications Center</a>
                <a href="${resolvePath('pages/auth/login.html')}" class="demo-nav-link">🔑 Sign In (Quick-Fills)</a>
                <a href="${resolvePath('pages/auth/register.html')}" class="demo-nav-link">📝 Registration Interface</a>
                <a href="${resolvePath('pages/auth/forgot-password.html')}" class="demo-nav-link">🔒 Password Recovery</a>
              </div>
            </div>

            <!-- Admin Control Center Pages -->
            <div style="background: var(--bg-elevated, #1D283E); border: 1px solid var(--border-subtle, rgba(255,255,255,0.06)); border-radius: var(--radius-md, 10px); padding: 14px;">
              <div style="font-size: 0.82rem; font-weight: 700; color: #34D399; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                <span>⚡</span> Admin Control Center (8 Pages)
              </div>
              <div style="display: flex; flex-direction: column; gap: 6px; font-size: 0.82rem;">
                <a href="${resolvePath('pages/admin/index.html')}" class="demo-nav-link">📊 Admin Dashboard (KPIs)</a>
                <a href="${resolvePath('pages/admin/products.html')}" class="demo-nav-link">🍲 Product Inventory Manager</a>
                <a href="${resolvePath('pages/admin/product-form.html')}" class="demo-nav-link">➕ Add / Edit Dish Form</a>
                <a href="${resolvePath('pages/admin/categories.html')}" class="demo-nav-link">🏷️ Category Manager</a>
                <a href="${resolvePath('pages/admin/orders.html')}" class="demo-nav-link">📦 Live Orders Dispatch</a>
                <a href="${resolvePath('pages/admin/restaurants.html')}" class="demo-nav-link">🏪 Kitchens & Hours Manager</a>
                <a href="${resolvePath('pages/admin/users.html')}" class="demo-nav-link">👥 Users & Access Directory</a>
                <a href="${resolvePath('pages/admin/settings.html')}" class="demo-nav-link">⚙️ Admin Settings & API Config</a>
              </div>

              <!-- Security Disclaimer -->
              <div style="margin-top: 14px; padding: 10px; background: rgba(0,0,0,0.25); border-radius: 6px; font-size: 0.74rem; color: var(--text-muted, #94A3B8); line-height: 1.4;">
                <strong style="color: #F87171;">⚠️ Notice:</strong> In demo mode, admin pages are publicly accessible for evaluation. Real role enforcement will be verified server-side by the PHP backend in API mode.
              </div>
            </div>

          </div>
        </div>

      </div>

      <!-- Modal Footer -->
      <div style="padding: 12px 24px; border-top: 1px solid var(--border-subtle, rgba(255,255,255,0.08)); display: flex; justify-content: space-between; align-items: center; background: var(--bg-elevated, #1D283E); font-size: 0.78rem; color: var(--text-muted, #94A3B8);">
        <span>FoodRun Frontend Prototype • Vanilla JS (ES Modules) + Bootstrap 5 CSS</span>
        <button id="closeDemoFooterBtn" type="button" class="btn-secondary" style="padding: 6px 14px; font-size: 0.78rem;">Close</button>
      </div>

    </div>
  `;

  // Inject styles for links
  const style = document.createElement('style');
  style.textContent = `
    .demo-nav-link {
      color: var(--text-secondary, #CBD5E1);
      text-decoration: none;
      padding: 5px 8px;
      border-radius: 4px;
      transition: background 0.15s, color 0.15s;
      display: block;
    }
    .demo-nav-link:hover {
      background: rgba(255, 112, 67, 0.15);
      color: var(--color-accent-highlight, #FF8A65);
    }
  `;
  document.head.appendChild(style);

  document.body.appendChild(modal);

  // Bind modal event listeners
  const closeBtn = document.getElementById('closeDemoModalBtn');
  const closeFooterBtn = document.getElementById('closeDemoFooterBtn');
  if (closeBtn) closeBtn.addEventListener('click', toggleDemoModal);
  if (closeFooterBtn) closeFooterBtn.addEventListener('click', toggleDemoModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) toggleDemoModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.style.display === 'flex') {
      toggleDemoModal();
    }
  });

  // Persona buttons
  document.getElementById('personaCustomerBtn')?.addEventListener('click', () => {
    authService.loginAsDemoCustomer();
    window.location.reload();
  });

  document.getElementById('personaAdminBtn')?.addEventListener('click', () => {
    authService.loginAsDemoAdmin();
    window.location.reload();
  });

  document.getElementById('personaLogoutBtn')?.addEventListener('click', () => {
    authService.logout();
    window.location.reload();
  });

  // Toggle Mode button
  document.getElementById('toggleAppModeBtn')?.addEventListener('click', () => {
    const nextMode = APP_CONFIG.isDemo() ? 'api' : 'demo';
    APP_CONFIG.setMode(nextMode);
    alert(`Switched to ${nextMode.toUpperCase()} Mode.\n\n${nextMode === 'demo' ? 'Now using local JSON mock data and localStorage.' : 'Now sending requests to: ' + APP_CONFIG.API_BASE_URL}`);
    window.location.reload();
  });

  // Reset Demo Data button
  document.getElementById('resetDemoDataBtn')?.addEventListener('click', () => {
    if (confirm('Reset all demo state (added dishes, order changes, saved addresses) back to initial mock datasets?')) {
      APP_CONFIG.resetDemoData();
      alert('Demo state reset successfully. Reloading page...');
      window.location.reload();
    }
  });
}

export function toggleDemoModal() {
  const modal = document.getElementById('foodrunDemoModal');
  if (!modal) {
    createDemoModal();
    return;
  }
  if (modal.style.display === 'flex') {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  } else {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }
}
