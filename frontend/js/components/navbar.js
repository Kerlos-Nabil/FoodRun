import { resolvePath, getAvatarHtml, escapeHtml } from '../utils/helpers.js';
import { cartService } from '../services/cart-service.js';
import { authService } from '../services/auth-service.js';
import { initAdminBar } from './admin-bar.js';

export function initNavbar(activePageKey = 'home') {
  let navbarContainer = document.querySelector('.navbar');
  if (!navbarContainer) {
    navbarContainer = document.createElement('header');
    navbarContainer.className = 'navbar';
    document.body.prepend(navbarContainer);
  }

  const currentUser = authService.getCurrentUser();
  const isAdmin = authService.isAdmin();
  const initialCartCount = cartService.getTotalCount();

  if (navbarContainer.dataset.dynamic === 'true' || navbarContainer.innerHTML.trim() === '') {
    navbarContainer.innerHTML = `
      <div class="container-narrow nav-container">
        <a href="${resolvePath('index.html')}" class="brand" aria-label="FoodRun Home">
          <div class="brand-symbol">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
          </div>
          <span class="brand-text">Food<span>Run</span></span>
        </a>

        <nav aria-label="Main Navigation">
          <ul class="nav-links">
            <li class="nav-link ${activePageKey === 'home' ? 'active' : ''}"><a href="${resolvePath('index.html')}">Home</a></li>
            <li class="nav-link ${activePageKey === 'restaurants' ? 'active' : ''}"><a href="${resolvePath('pages/restaurants/index.html')}">Restaurants</a></li>
            <li class="nav-link ${activePageKey === 'search' || activePageKey === 'food' ? 'active' : ''}"><a href="${resolvePath('pages/food/search.html')}">Search Food</a></li>
            <li class="nav-link ${activePageKey === 'cart' ? 'active' : ''}"><a href="${resolvePath('pages/cart/index.html')}">Order Bag</a></li>
            <li class="nav-link nav-admin-link" id="navAdminLink" style="display: ${isAdmin ? 'block' : 'none'};"><a href="${resolvePath('pages/admin/index.html')}" style="color: #34D399; font-weight: 700;">Admin Portal</a></li>
          </ul>
        </nav>

        <div class="nav-actions">
          <a href="${resolvePath('pages/food/search.html')}" class="btn-icon" id="navSearchTrigger" aria-label="Search dishes and kitchens" title="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </a>

          <a href="${resolvePath('pages/cart/index.html')}" class="cart-btn" id="cartBtn" aria-label="Shopping Cart" title="View Cart">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span class="cart-badge" id="cartBadge">${initialCartCount}</span>
          </a>

          <a href="${resolvePath('pages/auth/login.html')}" id="navAuthBtn" class="btn-secondary" style="padding: 8px 16px; font-size: 0.88rem;">Sign In</a>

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

  // Ensure mobile navigation drawer exists in DOM
  let mobileNav = document.getElementById('mobileNav');
  let mobileNavOverlay = document.getElementById('mobileNavOverlay');
  if (!mobileNav) {
    if (!mobileNavOverlay) {
      mobileNavOverlay = document.createElement('div');
      mobileNavOverlay.className = 'mobile-nav-overlay';
      mobileNavOverlay.id = 'mobileNavOverlay';
      document.body.appendChild(mobileNavOverlay);
    }

    mobileNav = document.createElement('aside');
    mobileNav.className = 'mobile-nav';
    mobileNav.id = 'mobileNav';
    mobileNav.setAttribute('aria-label', 'Mobile Menu');
    mobileNav.innerHTML = `
      <div class="mobile-nav-header">
        <div class="brand">
          <div class="brand-symbol">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
          </div>
          <span class="brand-text">Food<span>Run</span></span>
        </div>
        <button class="mobile-nav-close" id="mobileNavClose" aria-label="Close menu">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <ul class="mobile-nav-links">
        <li><a href="${resolvePath('index.html')}">Home</a></li>
        <li><a href="${resolvePath('pages/restaurants/index.html')}">Restaurants</a></li>
        <li><a href="${resolvePath('pages/food/search.html')}">Search Food</a></li>
        <li><a href="${resolvePath('pages/cart/index.html')}">Order Bag</a></li>
        <li class="mobile-admin-item" style="display: none;"><a href="${resolvePath('pages/admin/index.html')}" id="mobileAdminLink" style="color: #34D399; font-weight: 700;">Admin Dashboard</a></li>
        <li style="border-top: 1px solid var(--border-subtle); margin-top: 8px; padding-top: 8px;">
          <a href="${resolvePath('pages/auth/login.html')}" id="mobileAuthLink">Sign In / Account</a>
        </li>
      </ul>
    `;
    document.body.appendChild(mobileNav);
  }

  function syncAuthState() {
    const user = authService.getCurrentUser();
    const userIsAdmin = authService.isAdmin();
    const navAuthButton = document.getElementById('navAuthBtn');
    const mobileAuthLink = document.getElementById('mobileAuthLink');
    const adminLinkElements = document.querySelectorAll('.nav-admin-link, #navAdminLink, .mobile-admin-item, #mobileAdminLink');

    if (user) {
      if (navAuthButton) {
        navAuthButton.href = userIsAdmin ? resolvePath('pages/admin/index.html') : resolvePath('pages/account/profile.html');
        const firstName = escapeHtml(user.fullName ? user.fullName.split(' ')[0] : 'Account');
        navAuthButton.innerHTML = `
          <span style="display: flex; align-items: center; gap: 8px;">
            ${getAvatarHtml(user, 22)}
            <span>${firstName}</span>
          </span>
        `;
      }
      if (mobileAuthLink) {
        mobileAuthLink.href = userIsAdmin ? resolvePath('pages/admin/index.html') : resolvePath('pages/account/profile.html');
        mobileAuthLink.textContent = userIsAdmin ? '⚡ Admin Dashboard' : `👤 ${user.fullName || 'My Account'}`;
      }
      if (userIsAdmin) {
        adminLinkElements.forEach(element => { element.style.display = 'block'; });
      }
    } else {
      if (navAuthButton) {
        navAuthButton.href = resolvePath('pages/auth/login.html');
        navAuthButton.textContent = 'Sign In';
      }
      if (mobileAuthLink) {
        mobileAuthLink.href = resolvePath('pages/auth/login.html');
        mobileAuthLink.textContent = 'Sign In / Account';
      }
      adminLinkElements.forEach(element => { element.style.display = 'none'; });
    }

    initAdminBar();
  }

  function isNavLinkMatch(linkHref, key) {
    if (!linkHref || !key) return false;
    const cleanHref = linkHref.split('?')[0].split('#')[0];

    switch (key) {
      case 'home':
        return !cleanHref.includes('pages/') &&
               (cleanHref === 'index.html' || cleanHref === './index.html' || cleanHref.endsWith('/index.html') || cleanHref === '/' || cleanHref === '');
      case 'restaurants':
        return cleanHref.includes('restaurants');
      case 'search':
      case 'food':
        return cleanHref.includes('food') || cleanHref.includes('search');
      case 'cart':
        return cleanHref.includes('cart') || cleanHref.includes('checkout');
      case 'account':
        return cleanHref.includes('account') || cleanHref.includes('auth');
      case 'admin':
        return cleanHref.includes('admin');
      default:
        return false;
    }
  }

  if (activePageKey) {
    navbarContainer.querySelectorAll('.nav-links .nav-link').forEach(linkItem => {
      linkItem.classList.remove('active');
      const anchor = linkItem.querySelector('a');
      if (anchor && isNavLinkMatch(anchor.getAttribute('href') || '', activePageKey)) {
        linkItem.classList.add('active');
      }
    });

    const mobileNavList = document.querySelector('.mobile-nav-links');
    if (mobileNavList) {
      mobileNavList.querySelectorAll('a').forEach(anchor => {
        anchor.classList.remove('active');
        if (isNavLinkMatch(anchor.getAttribute('href') || '', activePageKey)) {
          anchor.classList.add('active');
        }
      });
    }
  }

  syncAuthState();
  window.addEventListener('foodrun:auth-changed', syncAuthState);

  const updateBadgeDisplay = (count) => {
    const badgeElement = document.getElementById('cartBadge');
    if (badgeElement) {
      badgeElement.textContent = count;
      badgeElement.classList.remove('bump');
      void badgeElement.offsetWidth;
      badgeElement.classList.add('bump');
    }
  };

  updateBadgeDisplay(cartService.getTotalCount());

  window.addEventListener('foodrun:cart-updated', (event) => {
    let currentCount = 0;
    if (event.detail && event.detail.totals && typeof event.detail.totals.itemCount === 'number') {
      currentCount = event.detail.totals.itemCount;
    } else if (event.detail && Array.isArray(event.detail.items)) {
      currentCount = event.detail.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    } else {
      currentCount = cartService.getTotalCount();
    }
    updateBadgeDisplay(currentCount);
  });

  const mobileToggle = document.getElementById('mobileToggle');
  if (mobileToggle) {
    const openMobileMenu = () => {
      const nav = document.getElementById('mobileNav');
      const overlay = document.getElementById('mobileNavOverlay');
      if (nav && overlay) {
        nav.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    };

    const closeMobileMenu = () => {
      const nav = document.getElementById('mobileNav');
      const overlay = document.getElementById('mobileNavOverlay');
      if (nav) nav.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      document.body.style.overflow = '';
    };

    mobileToggle.addEventListener('click', (event) => {
      if (event && event.preventDefault) event.preventDefault();
      openMobileMenu();
    });

    const navClose = document.getElementById('mobileNavClose');
    const navOverlay = document.getElementById('mobileNavOverlay');
    if (navClose) navClose.addEventListener('click', closeMobileMenu);
    if (navOverlay) navOverlay.addEventListener('click', closeMobileMenu);

    const navElement = document.getElementById('mobileNav');
    if (navElement) {
      navElement.addEventListener('click', (event) => {
        const link = event.target.closest('a');
        if (link) {
          closeMobileMenu();
        }
      });
    }

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMobileMenu();
    });
  }
}
