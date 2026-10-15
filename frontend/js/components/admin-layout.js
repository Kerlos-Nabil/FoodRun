/**
 * FoodRun — Reusable Admin Layout Component
 * 
 * Purpose:
 * Renders and manages the sidebar and top navigation for all admin portal pages.
 * Handles:
 * 1. Role verification (ensures user is admin or falls back to demo admin)
 * 2. Active menu item highlighting
 * 3. Mobile sidebar drawer toggles and overlay clicks
 * 4. Admin logout
 */

import { resolvePath } from '../utils/helpers.js';
import { authService } from '../services/auth-service.js';
import { APP_CONFIG } from '../config/app-config.js';
import { initDemoBadge } from './demo-badge.js';

/**
 * Initializes the administrative layout on any admin page
 * @param {string} activeMenuKey - 'dashboard', 'products', 'categories', 'orders', 'restaurants', 'users', 'settings'
 */
export function initAdminLayout(activeMenuKey = 'dashboard') {
  let currentUser = authService.getCurrentUser();
  const isDemo = APP_CONFIG.isDemo();

  // In API mode, enforce authentication
  if (!isDemo && (!currentUser || currentUser.role !== 'admin')) {
    window.location.href = resolvePath('pages/auth/login.html');
    return;
  }

  // In Demo mode, provide default admin persona if none is logged in
  if (!currentUser || currentUser.role !== 'admin') {
    currentUser = {
      id: 'admin-master',
      fullName: 'Demo Administrator',
      email: 'admin@gmail.com',
      role: 'admin',
      avatar: 'assets/images/avatar-2.jpg'
    };
  }

  // Mount universal demo mode indicator
  initDemoBadge();

  const sidebarElement = document.querySelector('.admin-sidebar');

  const adminNavItems = [
    { key: 'dashboard', label: 'Dashboard', url: 'index.html', icon: '📊' },
    { key: 'products', label: 'Products', url: 'products.html', icon: '🍲' },
    { key: 'categories', label: 'Categories', url: 'categories.html', icon: '🏷️' },
    { key: 'orders', label: 'Orders', url: 'orders.html', icon: '📦' },
    { key: 'restaurants', label: 'Restaurants', url: 'restaurants.html', icon: '🏪' },
    { key: 'users', label: 'Users & Access', url: 'users.html', icon: '👥' },
    { key: 'settings', label: 'Settings', url: 'settings.html', icon: '⚙️' }
  ];

  // Dynamically inject sidebar HTML if empty
  if (sidebarElement && sidebarElement.innerHTML.trim() === '') {
    sidebarElement.innerHTML = `
      <div class="admin-sidebar-header">
        <a href="${resolvePath('index.html')}" class="brand" style="text-decoration: none;">
          <div class="brand-symbol">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
          </div>
          <span class="brand-text">Food<span>Run</span></span>
        </a>
        <span class="admin-badge-tag">ADMIN</span>
      </div>

      <nav class="admin-nav" aria-label="Admin Navigation">
        <div class="admin-nav-heading">Platform Management</div>
        ${adminNavItems.map(item => `
          <a href="${item.url}" class="admin-nav-link ${activeMenuKey === item.key ? 'active' : ''}">
            <span>${item.icon}</span>
            <span>${item.label}</span>
          </a>
        `).join('')}

        <div class="admin-nav-heading" style="margin-top: 18px;">Customer Store</div>
        <a href="${resolvePath('index.html')}" class="admin-nav-link" target="_blank">
          <span>🌐</span>
          <span>Open Live Site ↗</span>
        </a>
        <a href="${resolvePath('pages/restaurants/index.html')}" class="admin-nav-link">
          <span>🍽️</span>
          <span>Browse Restaurants</span>
        </a>
      </nav>

      <div style="padding: var(--space-md); border-top: 1px solid var(--border-subtle); display: flex; align-items: center; gap: 10px; margin-top: auto;">
        <img src="${resolvePath('assets/images/avatar-2.jpg')}" alt="Admin" style="width: 36px; height: 36px; border-radius: 50%; border: 1.5px solid var(--color-accent);">
        <div style="flex-grow: 1; overflow: hidden;">
          <div style="font-size: 0.84rem; font-weight: 700; color: var(--text-primary); text-overflow: ellipsis; white-space: nowrap;">${currentUser.fullName || 'Administrator'}</div>
          <div style="font-size: 0.74rem; color: var(--text-muted); text-overflow: ellipsis; white-space: nowrap;">${currentUser.email || 'admin@gmail.com'}</div>
        </div>
        <button id="adminSidebarLogout" type="button" title="Sign out of admin" style="background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.3); color: #F87171; border-radius: var(--radius-sm); padding: 4px 8px; font-size: 0.76rem; cursor: pointer;">
          🚪
        </button>
      </div>
    `;

    const logoutButton = document.getElementById('adminSidebarLogout');
    if (logoutButton) {
      logoutButton.addEventListener('click', () => {
        authService.logout();
        window.location.href = resolvePath('pages/auth/login.html');
      });
    }
  }

  // Ensure active class is set on links
  if (sidebarElement) {
    sidebarElement.querySelectorAll('.admin-nav-link').forEach(link => {
      const linkHref = link.getAttribute('href') || '';
      link.classList.remove('active');
      const isMatch = (activeMenuKey === 'dashboard' && (linkHref === 'index.html' || linkHref.endsWith('/admin/index.html') || linkHref.endsWith('/admin/'))) ||
        (activeMenuKey !== 'dashboard' && activeMenuKey && linkHref.includes(activeMenuKey));
      if (isMatch) {
        link.classList.add('active');
      }
    });
  }

  // Mobile sidebar drawer toggle logic
  const toggleButton = document.getElementById('adminSidebarToggle');
  let adminOverlay = document.getElementById('adminSidebarOverlay');
  if (!adminOverlay) {
    adminOverlay = document.createElement('div');
    adminOverlay.id = 'adminSidebarOverlay';
    adminOverlay.className = 'admin-sidebar-overlay';
    document.body.appendChild(adminOverlay);
  }

  const closeSidebarDrawer = () => {
    if (sidebarElement) sidebarElement.classList.remove('open');
    if (adminOverlay) adminOverlay.classList.remove('open');
  };

  if (toggleButton && sidebarElement) {
    toggleButton.addEventListener('click', (event) => {
      if (event && event.stopPropagation) event.stopPropagation();
      const isOpen = sidebarElement.classList.toggle('open');
      if (adminOverlay) adminOverlay.classList.toggle('open', isOpen);
    });
  }

  if (adminOverlay) {
    adminOverlay.addEventListener('click', closeSidebarDrawer);
  }

  if (sidebarElement) {
    sidebarElement.addEventListener('click', (event) => {
      const clickedLink = event.target.closest('a');
      if (clickedLink) {
        closeSidebarDrawer();
      }
    });
  }
}
