/**
 * FoodRun — Administrator Bar & In-Context Edit Controls
 * 
 * Purpose:
 * When a user is signed in with the 'admin' role, this component:
 * 1. Displays a sticky top administrative shortcut bar across all live site pages.
 * 2. Displays a floating quick hub in the bottom right corner (Add Dish, Dashboard).
 * 3. Injects direct "Edit Dish" and "Manage Kitchen" shortcut badges onto catalog cards.
 */

import { authService } from '../services/auth-service.js';
import { resolvePath } from '../utils/helpers.js';
import { initDemoBadge } from './demo-badge.js';

/**
 * Initializes or updates admin controls based on current authentication state
 */
export function initAdminBar() {
  initDemoBadge();

  const currentUser = authService.getCurrentUser();
  const isAdminLoggedIn = currentUser && currentUser.role === 'admin';

  let adminTopBar = document.getElementById('adminTopBar');
  let adminFloatingHub = document.getElementById('adminFloatingHub');

  // If not logged in as admin, clean up and remove any administrative elements
  if (!isAdminLoggedIn) {
    document.body.classList.remove('has-admin-bar');
    if (adminTopBar) adminTopBar.remove();
    if (adminFloatingHub) adminFloatingHub.remove();
    document.querySelectorAll('.admin-edit-badge, .admin-kitchen-badge').forEach(badge => badge.remove());
    return;
  }

  // Administrator is active:
  document.body.classList.add('has-admin-bar');

  // 1. Sticky Top Admin Bar
  if (!adminTopBar) {
    adminTopBar = document.createElement('div');
    adminTopBar.id = 'adminTopBar';
    adminTopBar.className = 'admin-live-topbar';
    adminTopBar.style.cssText = `
      background: linear-gradient(90deg, #161F30 0%, #1A253C 50%, #161F30 100%);
      border-bottom: 2px solid var(--color-accent);
      padding: 9px 24px;
      font-size: 0.84rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: var(--text-secondary);
      position: sticky;
      top: 0;
      z-index: 1001;
      box-shadow: 0 4px 15px rgba(0,0,0,0.5);
    `;
    adminTopBar.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
        <span style="background: var(--color-accent); color: #FFF; font-weight: 800; padding: 3px 10px; border-radius: var(--radius-full); font-size: 0.74rem; letter-spacing: 0.04em;">ADMINISTRATOR ACTIVE</span>
        <span style="color: var(--text-primary); font-weight: 600;">Signed in as <strong>${currentUser.email || 'admin@gmail.com'}</strong></span>
      </div>
      <div style="display: flex; gap: 14px; align-items: center; flex-wrap: wrap;">
        <a href="${resolvePath('pages/admin/index.html')}" style="color: var(--color-accent-highlight); font-weight: 700; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>📊</span> <span>Admin Dashboard</span>
        </a>
        <a href="${resolvePath('pages/admin/products.html')}" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>🍲</span> <span>Manage Dishes</span>
        </a>
        <a href="${resolvePath('pages/admin/product-form.html')}" style="color: #34D399; font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>➕</span> <span>Add Dish</span>
        </a>
        <a href="${resolvePath('pages/admin/restaurants.html')}" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>🏪</span> <span>Kitchens</span>
        </a>
        <a href="${resolvePath('pages/admin/categories.html')}" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>🏷️</span> <span>Categories</span>
        </a>
        <a href="${resolvePath('pages/admin/orders.html')}" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>📦</span> <span>Orders</span>
        </a>
        <a href="${resolvePath('pages/admin/users.html')}" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>👥</span> <span>Users</span>
        </a>
        <a href="${resolvePath('pages/admin/settings.html')}" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>⚙️</span> <span>Settings</span>
        </a>
        <a href="${resolvePath('pages/demo.html')}" style="color: var(--color-accent-highlight); font-weight: 700; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <span>⚡</span> <span>Demo Hub</span>
        </a>
        <button id="adminQuickLogoutBtn" type="button" style="background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.4); color: #F87171; border-radius: var(--radius-sm); padding: 4px 12px; font-size: 0.78rem; font-weight: 600; cursor: pointer; transition: background 0.2s;">
          Log Out
        </button>
      </div>
    `;
    document.body.prepend(adminTopBar);

    const logoutBtn = document.getElementById('adminQuickLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        authService.logout();
        window.location.reload();
      });
    }
  }

  // 2. Floating Admin Quick Hub
  if (!adminFloatingHub) {
    adminFloatingHub = document.createElement('div');
    adminFloatingHub.id = 'adminFloatingHub';
    adminFloatingHub.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 999;
      display: flex;
      gap: 8px;
      align-items: center;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      border-radius: var(--radius-full);
      background: rgba(22, 31, 48, 0.95);
      border: 1px solid var(--color-accent);
      padding: 6px 12px;
      backdrop-filter: blur(10px);
    `;
    adminFloatingHub.innerHTML = `
      <span style="font-size: 0.8rem; font-weight: 700; color: var(--color-accent-highlight); display: flex; align-items: center; gap: 4px;">
        ⚡ Admin Mode
      </span>
      <a href="${resolvePath('pages/admin/product-form.html')}" class="btn-primary" style="padding: 6px 12px; font-size: 0.78rem; border-radius: var(--radius-full); text-decoration: none;">
        ➕ Add Dish
      </a>
      <a href="${resolvePath('pages/admin/index.html')}" class="btn-secondary" style="padding: 6px 12px; font-size: 0.78rem; border-radius: var(--radius-full); text-decoration: none;">
        Dashboard
      </a>
    `;
    document.body.appendChild(adminFloatingHub);
  }

  // 3. Attach Contextual Management Badges to dishes and restaurants on page
  attachManagementBadges();

  // Watch for newly rendered DOM cards (e.g. after search or filtering)
  if ('MutationObserver' in window && !window.__foodrunAdminObserverAttached) {
    window.__foodrunAdminObserverAttached = true;
    const observer = new MutationObserver(() => {
      attachManagementBadges();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

/**
 * Attaches "Edit Dish" badge to dish cards and "Manage Kitchen" to restaurant cards
 */
function attachManagementBadges() {
  const currentUser = authService.getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') return;

  // Dishes Badges
  document.querySelectorAll('.dish-card').forEach(card => {
    if (!card.querySelector('.admin-edit-badge')) {
      const dishId = card.getAttribute('data-id') || card.getAttribute('data-food-id') || 'dish-1';
      const badgeLink = document.createElement('a');
      badgeLink.className = 'admin-edit-badge';
      badgeLink.href = `${resolvePath('pages/admin/product-form.html')}?id=${dishId}`;
      badgeLink.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(14,20,32,0.92);
        border: 1px solid var(--color-accent);
        color: var(--color-accent-highlight);
        font-size: 0.72rem;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: var(--radius-sm);
        text-decoration: none;
        z-index: 5;
        box-shadow: 0 2px 6px rgba(0,0,0,0.5);
      `;
      badgeLink.innerHTML = `✏️ Edit Dish`;
      badgeLink.addEventListener('click', (event) => event.stopPropagation());
      card.style.position = 'relative';
      card.appendChild(badgeLink);
    }
  });

  // Restaurant Badges
  document.querySelectorAll('.restaurant-card').forEach(card => {
    if (!card.querySelector('.admin-kitchen-badge')) {
      const badgeLink = document.createElement('a');
      badgeLink.className = 'admin-kitchen-badge';
      badgeLink.href = resolvePath('pages/admin/restaurants.html');
      badgeLink.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(14,20,32,0.92);
        border: 1px solid rgba(52, 211, 153, 0.6);
        color: #34D399;
        font-size: 0.72rem;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: var(--radius-sm);
        text-decoration: none;
        z-index: 5;
        box-shadow: 0 2px 6px rgba(0,0,0,0.5);
      `;
      badgeLink.innerHTML = `⚙️ Manage Kitchen`;
      badgeLink.addEventListener('click', (event) => event.stopPropagation());
      card.style.position = 'relative';
      card.appendChild(badgeLink);
    }
  });
}
