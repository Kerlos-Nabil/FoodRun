import { resolvePath } from '../utils/helpers.js';
import { authService } from '../services/auth-service.js';

export function initAdminLayout(activeMenuKey = 'dashboard') {
  const currentUser = authService.getCurrentUser();

  if (!currentUser || currentUser.role !== 'admin') {
    window.location.href = resolvePath('pages/auth/login.html');
    return;
  }

  const sidebarElement = document.querySelector('.admin-sidebar');
  const topbarElement = document.querySelector('.admin-topbar');

  const adminNavItems = [
    { key: 'dashboard', label: 'Dashboard', url: 'index.html', icon: '📊' },
    { key: 'products', label: 'Products', url: 'products.html', icon: '🍲' },
    { key: 'categories', label: 'Categories', url: 'categories.html', icon: '🏷️' },
    { key: 'orders', label: 'Orders', url: 'orders.html', icon: '📦' },
    { key: 'restaurants', label: 'Restaurants', url: 'restaurants.html', icon: '🏪' },
    { key: 'users', label: 'Users & Access', url: 'users.html', icon: '👥' }
  ];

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
      </nav>

      <div class="admin-sidebar-profile" style="padding: var(--space-md); border-top: 1px solid var(--border-subtle); display: flex; align-items: center; gap: 10px; margin-top: auto;">
        <img src="${resolvePath(currentUser.avatar || 'assets/images/avatar-2.jpg')}" alt="Admin" style="width: 36px; height: 36px; border-radius: 50%; border: 1.5px solid var(--color-accent); object-fit: cover;">
        <div style="flex-grow: 1; overflow: hidden;">
          <div style="font-size: 0.84rem; font-weight: 700; color: var(--text-primary); text-overflow: ellipsis; white-space: nowrap;">${currentUser.fullName || 'Administrator'}</div>
          <div style="font-size: 0.74rem; color: var(--text-muted); text-overflow: ellipsis; white-space: nowrap;">${currentUser.email || 'Admin'}</div>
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

  if (topbarElement && topbarElement.innerHTML.trim() === '') {
    const keyTitleMap = {
      dashboard: 'Dashboard',
      products: 'Products',
      categories: 'Categories',
      orders: 'Orders',
      restaurants: 'Restaurants',
      users: 'Users & Access'
    };
    const currentTitle = keyTitleMap[activeMenuKey] || 'Admin Portal';
    topbarElement.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <button type="button" id="adminSidebarToggle" class="btn-icon" aria-label="Toggle Sidebar" style="display: inline-flex;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <span style="font-size: 0.86rem; color: var(--text-muted);" class="admin-topbar-breadcrumb">
          FoodRun Admin &rsaquo; <strong style="color: var(--text-primary); text-transform: capitalize;">${currentTitle}</strong>
        </span>
      </div>
      <div class="admin-topbar-actions" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        <div class="admin-api-badge" style="background: rgba(255, 112, 67, 0.12); border: 1px solid rgba(255,112,67,0.3); border-radius: var(--radius-sm); padding: 5px 12px; font-size: 0.78rem; color: var(--color-accent-highlight); font-weight: 700;">
          ⚡ REST API Mode
        </div>
        <a href="${resolvePath('index.html')}" class="btn-secondary" style="padding: 7px 14px; font-size: 0.82rem;">
          Customer View ↗
        </a>
        <a href="${resolvePath('pages/auth/login.html')}" class="btn-secondary" style="padding: 7px 14px; font-size: 0.82rem;">
          Switch Account
        </a>
      </div>
    `;
  }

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

    const staticEmail = sidebarElement.querySelector('.admin-sidebar-profile div div:last-child');
    const staticName = sidebarElement.querySelector('.admin-sidebar-profile div div:first-child');
    if (staticEmail) staticEmail.textContent = currentUser.email || '';
    if (staticName) staticName.textContent = currentUser.fullName || 'Administrator';
  }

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

  const adminMain = document.querySelector('.admin-main');
  let adminFooter = document.querySelector('.admin-footer');
  if (!adminFooter && adminMain) {
    adminFooter = document.createElement('footer');
    adminFooter.className = 'admin-footer';
    adminMain.appendChild(adminFooter);
  }
  if (adminFooter && adminFooter.innerHTML.trim() === '') {
    adminFooter.innerHTML = `
      <div>FoodRun Administration System</div>
      <div style="font-weight: 600; color: var(--text-secondary);">Developed by Spaghetti Coders 💖</div>
    `;
  }
}
