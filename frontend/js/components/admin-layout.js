/**
 * FoodRun — Reusable Admin Layout Component
 * Preserves the embedded Sidebar and Topbar markup, handles responsive drawer toggles,
 * and maintains active navigation states.
 */

import { resolvePath } from '../utils/helpers.js';
import { authService } from '../services/auth-service.js';
import { APP_CONFIG } from '../config/app-config.js';
import { initDemoBadge } from './demo-badge.js';

export function initAdminLayout(activeKey = 'dashboard') {
  let user = authService.getCurrentUser();
  const isDemo = APP_CONFIG.isDemo();

  // In API mode, enforce real authentication and authorization
  if (!isDemo && (!user || user.role !== 'admin')) {
    window.location.href = resolvePath('pages/auth/login.html');
    return;
  }

  // In Demo mode, allow open evaluation with simulated admin persona if not already signed in
  if (!user || user.role !== 'admin') {
    user = {
      id: 'admin-master',
      fullName: 'Demo Administrator',
      email: 'admin@gmail.com',
      role: 'admin',
      avatar: 'assets/images/avatar-2.jpg'
    };
  }

  // Mount universal demo indicator
  initDemoBadge();

  const sidebar = document.querySelector('.admin-sidebar');
  const topbar = document.querySelector('.admin-topbar');
  const adminMain = document.querySelector('.admin-main');

  // Insert demo notification banner inside admin workspace if in demo mode
  if (isDemo && adminMain && !document.getElementById('adminDemoModeBanner')) {
    const demoBanner = document.createElement('div');
    demoBanner.id = 'adminDemoModeBanner';
    demoBanner.style.cssText = `
      background: linear-gradient(90deg, rgba(255,112,67,0.18) 0%, rgba(22,31,48,0.95) 100%);
      border-bottom: 1px solid rgba(255,112,67,0.35);
      padding: 7px 24px;
      font-size: 0.78rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #F8FAFC;
      z-index: 50;
      flex-wrap: wrap;
      gap: 8px;
    `;
    demoBanner.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="background: var(--color-accent, #FF7043); color: #FFF; font-weight: 800; padding: 2px 6px; border-radius: 4px; font-size: 0.68rem; letter-spacing: 0.04em;">DEMO MODE ACTIVE</span>
        <span style="color: var(--text-secondary, #94A3B8);">Admin operations use mock data and browser storage. No real database or PHP backend is connected.</span>
      </div>
      <div style="display: flex; gap: 12px; align-items: center;">
        <a href="${resolvePath('pages/admin/settings.html')}" style="color: var(--color-accent-highlight, #FF8A65); text-decoration: none; font-weight: 700;">API Settings ⚙️</a>
        <a href="${resolvePath('pages/demo.html')}" style="color: #FFF; text-decoration: underline; font-weight: 600;">Demo Hub ↗</a>
      </div>
    `;
    adminMain.prepend(demoBanner);
  }

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', url: 'index.html', icon: '📊' },
    { key: 'products', label: 'Products', url: 'products.html', icon: '🍲' },
    { key: 'categories', label: 'Categories', url: 'categories.html', icon: '🏷️' },
    { key: 'orders', label: 'Orders', url: 'orders.html', icon: '📦' },
    { key: 'restaurants', label: 'Restaurants', url: 'restaurants.html', icon: '🏪' },
    { key: 'users', label: 'Users & Access', url: 'users.html', icon: '👥' },
    { key: 'settings', label: 'Settings', url: 'settings.html', icon: '⚙️' }
  ];

  // Only inject if container was dynamically mounted or empty
  if (sidebar && sidebar.innerHTML.trim() === '') {
    sidebar.innerHTML = `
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
        ${navItems.map(item => `
          <a href="${item.url}" class="admin-nav-link ${activeKey === item.key ? 'active' : ''}">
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
          <div style="font-size: 0.84rem; font-weight: 700; color: var(--text-primary); text-overflow: ellipsis; white-space: nowrap;">${user.fullName || 'Administrator'}</div>
          <div style="font-size: 0.74rem; color: var(--text-muted); text-overflow: ellipsis; white-space: nowrap;">${user.email || 'admin@gmail.com'}</div>
        </div>
        <button id="adminSidebarLogout" type="button" title="Sign out of admin" style="background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.3); color: #F87171; border-radius: var(--radius-sm); padding: 4px 8px; font-size: 0.76rem; cursor: pointer;">
          🚪
        </button>
      </div>
    `;

    const sidebarLogout = document.getElementById('adminSidebarLogout');
    if (sidebarLogout) {
      sidebarLogout.addEventListener('click', () => {
        authService.logout();
        window.location.href = resolvePath('pages/auth/login.html');
      });
    }
  }

  // Ensure active class is set on links
  if (sidebar) {
    sidebar.querySelectorAll('.admin-nav-link').forEach(link => {
      const href = link.getAttribute('href') || '';
      link.classList.remove('active');
      const isMatch = (activeKey === 'dashboard' && (href === 'index.html' || href.endsWith('/admin/index.html') || href.endsWith('/admin/'))) ||
                      (activeKey !== 'dashboard' && activeKey && href.includes(activeKey));
      if (isMatch) {
        link.classList.add('active');
      }
    });
  }

  // Sidebar toggle logic for mobile and tablet
  const toggleBtn = document.getElementById('adminSidebarToggle');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }
}
