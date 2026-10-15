/**
 * FoodRun — Reusable Navbar Component
 * Renders and enhances consistent navigation across root and nested pages,
 * with real-time cart badge synchronization, auth role detection, and mobile drawer controls.
 */

import { resolvePath } from '../utils/helpers.js';
import { cartService } from '../services/cart-service.js';
import { authService } from '../services/auth-service.js';
import { initAdminBar } from './admin-bar.js';
import { initDemoBadge } from './demo-badge.js';

export function initNavbar(activeKey = 'home') {
  const container = document.querySelector('.navbar');
  if (!container) return;

  // Mount universal Demo Mode Indicator
  initDemoBadge();

  const user = authService.getCurrentUser();
  const cartCount = cartService.getTotalCount();

  // If container is empty or requested to be dynamically injected:
  if (container.dataset.dynamic === 'true' || container.innerHTML.trim() === '') {
    container.innerHTML = `
      <div class="container-narrow nav-container">
        <!-- Brand Logo -->
        <a href="${resolvePath('index.html')}" class="brand" aria-label="FoodRun Home">
          <div class="brand-symbol">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
          </div>
          <span class="brand-text">Food<span>Run</span></span>
        </a>

        <!-- Desktop Navigation Links -->
        <nav aria-label="Main Navigation">
          <ul class="nav-links">
            <li class="nav-link ${activeKey === 'home' ? 'active' : ''}"><a href="${resolvePath('index.html')}">Home</a></li>
            <li class="nav-link ${activeKey === 'restaurants' ? 'active' : ''}"><a href="${resolvePath('pages/restaurants/index.html')}">Restaurants</a></li>
            <li class="nav-link ${activeKey === 'search' || activeKey === 'food' ? 'active' : ''}"><a href="${resolvePath('pages/food/search.html')}">Search Food</a></li>
            <li class="nav-link ${activeKey === 'cart' ? 'active' : ''}"><a href="${resolvePath('pages/cart/index.html')}">Order Bag</a></li>
            <li class="nav-link nav-demo-link ${activeKey === 'demo' ? 'active' : ''}"><a href="${resolvePath('pages/demo.html')}" style="color: var(--color-accent-highlight, #FFC078); font-weight: 700;">⚡ Demo Hub</a></li>
            <li class="nav-link nav-admin-link" id="navAdminLink" style="display: ${user && user.role === 'admin' ? 'block' : 'none'};"><a href="${resolvePath('pages/admin/index.html')}" style="color: #34D399; font-weight: 700;">Admin Portal</a></li>
          </ul>
        </nav>

        <!-- Nav Controls -->
        <div class="nav-actions">
          <!-- Search Link -->
          <a href="${resolvePath('pages/food/search.html')}" class="btn-icon" id="navSearchTrigger" aria-label="Search dishes and kitchens" title="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </a>

          <!-- Cart Button -->
          <a href="${resolvePath('pages/cart/index.html')}" class="cart-btn" id="cartBtn" aria-label="Shopping Cart" title="View Cart">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span class="cart-badge" id="cartBadge">${cartCount}</span>
          </a>

          <!-- User / Auth -->
          <a href="${resolvePath('pages/auth/login.html')}" id="navAuthBtn" class="btn-secondary" style="padding: 8px 16px; font-size: 0.88rem;">Sign In</a>

          <!-- Mobile Menu Toggle -->
          <button class="mobile-toggle" id="mobileToggle" type="button" aria-label="Toggle navigation menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    `;
  }

  // Update Auth State on Navbar Elements
  function syncAuthState() {
    const currentUser = authService.getCurrentUser();
    const navAuthBtn = document.getElementById('navAuthBtn');
    const mobileAuthLink = document.getElementById('mobileAuthLink');
    const adminLinks = document.querySelectorAll('.nav-admin-link, #navAdminLink, .mobile-admin-item, #mobileAdminLink');

    if (currentUser) {
      if (navAuthBtn) {
        navAuthBtn.href = currentUser.role === 'admin' ? resolvePath('pages/admin/index.html') : resolvePath('pages/account/profile.html');
        navAuthBtn.innerHTML = `
          <span style="display: flex; align-items: center; gap: 6px;">
            <span>${currentUser.role === 'admin' ? '⚡' : '👤'}</span>
            <span>${currentUser.fullName ? currentUser.fullName.split(' ')[0] : 'Account'}</span>
          </span>
        `;
      }
      if (mobileAuthLink) {
        mobileAuthLink.href = currentUser.role === 'admin' ? resolvePath('pages/admin/index.html') : resolvePath('pages/account/profile.html');
        mobileAuthLink.textContent = currentUser.role === 'admin' ? '⚡ Admin Dashboard' : `👤 ${currentUser.fullName || 'My Account'}`;
      }
      if (currentUser.role === 'admin') {
        adminLinks.forEach(el => { el.style.display = 'block'; });
      }
    } else {
      if (navAuthBtn) {
        navAuthBtn.href = resolvePath('pages/auth/login.html');
        navAuthBtn.textContent = 'Sign In';
      }
      if (mobileAuthLink) {
        mobileAuthLink.href = resolvePath('pages/auth/login.html');
        mobileAuthLink.textContent = 'Sign In / Account';
      }
      adminLinks.forEach(el => { el.style.display = 'none'; });
    }

    // Synchronize sticky admin bar and badges across all pages
    initAdminBar();
  }

  // Ensure Demo Hub link is present in both desktop and mobile navs
  const navLinksUl = container.querySelector('.nav-links');
  if (navLinksUl && !navLinksUl.querySelector('.nav-demo-link')) {
    const demoLi = document.createElement('li');
    demoLi.className = `nav-link nav-demo-link ${activeKey === 'demo' ? 'active' : ''}`;
    demoLi.innerHTML = `<a href="${resolvePath('pages/demo.html')}" style="color: var(--color-accent-highlight, #FFC078); font-weight: 700;">⚡ Demo Hub</a>`;
    const adminLink = navLinksUl.querySelector('.nav-admin-link');
    if (adminLink) {
      navLinksUl.insertBefore(demoLi, adminLink);
    } else {
      navLinksUl.appendChild(demoLi);
    }
  }

  const mobileNavUl = document.querySelector('.mobile-nav-links');
  if (mobileNavUl && !mobileNavUl.querySelector('.mobile-demo-link')) {
    const mobileLi = document.createElement('li');
    mobileLi.className = 'mobile-demo-link';
    mobileLi.innerHTML = `<a href="${resolvePath('pages/demo.html')}" style="color: var(--color-accent-highlight, #FFC078); font-weight: 700;">⚡ Demo Hub & Pages Directory</a>`;
    const mobileAdmin = mobileNavUl.querySelector('.mobile-admin-item') || mobileNavUl.querySelector('#mobileAdminLink');
    if (mobileAdmin) {
      mobileNavUl.insertBefore(mobileLi, mobileAdmin);
    } else {
      mobileNavUl.appendChild(mobileLi);
    }
  }

  function isNavLinkMatch(href, key) {
    if (!href || !key) return false;
    const cleanHref = href.split('?')[0].split('#')[0];

    switch (key) {
      case 'home':
        return !cleanHref.includes('pages/') &&
               !cleanHref.includes('admin/') &&
               !cleanHref.includes('restaurants') &&
               !cleanHref.includes('food') &&
               !cleanHref.includes('cart') &&
               !cleanHref.includes('checkout') &&
               !cleanHref.includes('demo') &&
               !cleanHref.includes('account') &&
               !cleanHref.includes('auth') &&
               (cleanHref === 'index.html' || cleanHref === './index.html' || cleanHref.endsWith('/index.html') || cleanHref === '/' || cleanHref === '');

      case 'restaurants':
        return cleanHref.includes('restaurants');

      case 'search':
      case 'food':
        return cleanHref.includes('food') || cleanHref.includes('search');

      case 'cart':
        return cleanHref.includes('cart') || cleanHref.includes('checkout');

      case 'demo':
        return cleanHref.includes('demo');

      case 'account':
        return cleanHref.includes('account') || cleanHref.includes('auth');

      case 'admin':
        return cleanHref.includes('admin');

      default:
        return false;
    }
  }

  // Synchronize active link on navigation items
  if (activeKey) {
    container.querySelectorAll('.nav-links .nav-link').forEach(link => {
      link.classList.remove('active');
      const a = link.querySelector('a');
      if (a && isNavLinkMatch(a.getAttribute('href') || '', activeKey)) {
        link.classList.add('active');
      }
    });

    // Also synchronize active link in mobile drawer menu
    const mobileUl = document.querySelector('.mobile-nav-links');
    if (mobileUl) {
      mobileUl.querySelectorAll('a').forEach(a => {
        a.classList.remove('active');
        if (isNavLinkMatch(a.getAttribute('href') || '', activeKey)) {
          a.classList.add('active');
        }
      });
    }
  }

  syncAuthState();
  window.addEventListener('foodrun:auth-changed', syncAuthState);

  // Bind live cart badge updates
  const updateBadge = (count) => {
    const badge = document.getElementById('cartBadge');
    if (badge) {
      badge.textContent = count;
      badge.classList.remove('bump');
      void badge.offsetWidth;
      badge.classList.add('bump');
    }
  };

  updateBadge(cartService.getTotalCount());

  window.addEventListener('foodrun:cart-updated', (e) => {
    let count = 0;
    if (e.detail && e.detail.totals && typeof e.detail.totals.itemCount === 'number') {
      count = e.detail.totals.itemCount;
    } else if (e.detail && Array.isArray(e.detail.items)) {
      count = e.detail.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    } else {
      count = cartService.getTotalCount();
    }
    updateBadge(count);
  });

  // Mobile menu interactions
  const mobileToggle = document.getElementById('mobileToggle');

  if (mobileToggle) {
    const openMenu = () => {
      const nav = document.getElementById('mobileNav');
      const overlay = document.getElementById('mobileNavOverlay');
      if (nav && overlay) {
        nav.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    };

    const closeMenu = () => {
      const nav = document.getElementById('mobileNav');
      const overlay = document.getElementById('mobileNavOverlay');
      if (nav) nav.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      document.body.style.overflow = '';
    };

    mobileToggle.addEventListener('click', (e) => {
      if (e && e.preventDefault) e.preventDefault();
      openMenu();
    });

    const navClose = document.getElementById('mobileNavClose');
    const navOverlay = document.getElementById('mobileNavOverlay');
    if (navClose) {
      navClose.addEventListener('click', (e) => {
        if (e && e.preventDefault) e.preventDefault();
        closeMenu();
      });
    }
    if (navOverlay) {
      navOverlay.addEventListener('click', (e) => {
        if (e && e.preventDefault) e.preventDefault();
        closeMenu();
      });
    }

    // Event delegation on mobile navigation drawer to close drawer on link click WITHOUT preventing navigation
    const mobileNav = document.getElementById('mobileNav');
    if (mobileNav) {
      mobileNav.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (link) {
          // Allow default navigation to proceed normally - do NOT preventDefault!
          closeMenu();
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }
}
