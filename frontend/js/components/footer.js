/**
 * FoodRun — Reusable Footer Component
 * 
 * Purpose: Renders a consistent brand footer across all pages with automatically
 * resolved relative paths so links work regardless of folder depth.
 */

import { resolvePath } from '../utils/helpers.js';

/**
 * Mounts or populates the brand footer
 */
export function initFooter() {
  const footerContainer = document.querySelector('.footer');
  if (!footerContainer) return;

  // Only dynamically generate HTML if footer has data-dynamic="true" or is empty
  if (footerContainer.dataset.dynamic === 'true' || footerContainer.innerHTML.trim() === '') {
    footerContainer.innerHTML = `
      <div class="container-narrow">
        <div class="footer-grid">
          <!-- Brand Description -->
          <div class="footer-brand-col">
            <div class="brand">
              <div class="brand-symbol">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
              </div>
              <span class="brand-text">Food<span>Run</span></span>
            </div>
            <p class="footer-brand-desc">
              Curated food delivery connecting discerning diners with the city's finest independent kitchens. Freshly prepared, thermally sealed, and reliably delivered.
            </p>
            <div class="footer-social-row">
              <a href="#" class="social-icon-btn" aria-label="FoodRun on Twitter/X">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="#" class="social-icon-btn" aria-label="FoodRun on Instagram">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
            </div>
          </div>

          <!-- Navigation Links: Explore -->
          <div>
            <h4 class="footer-col-title">Explore</h4>
            <ul class="footer-links">
              <li><a href="${resolvePath('pages/restaurants/index.html')}">Explore Restaurants</a></li>
              <li><a href="${resolvePath('pages/food/search.html')}">Search Dishes</a></li>
              <li><a href="${resolvePath('index.html#categories')}">Food Categories</a></li>
              <li><a href="${resolvePath('pages/cart/index.html')}">My Order Cart</a></li>
            </ul>
          </div>

          <!-- Navigation Links: Platform & Admin -->
          <div>
            <h4 class="footer-col-title">Platform</h4>
            <ul class="footer-links">
              <li><a href="${resolvePath('index.html')}">Home</a></li>
              <li><a href="${resolvePath('pages/demo.html')}" style="color: var(--color-accent-highlight); font-weight: 700;">  Demo Hub Directory</a></li>
              <li><a href="${resolvePath('pages/admin/index.html')}">Admin Dashboard</a></li>
              <li><a href="${resolvePath('pages/account/orders.html')}">Order Tracking</a></li>
              <li><a href="${resolvePath('pages/auth/login.html')}">Account Sign In</a></li>
            </ul>
          </div>

          <!-- Navigation Links: Support -->
          <div>
            <h4 class="footer-col-title">Support</h4>
            <ul class="footer-links">
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Delivery Coverage</a></li>
              <li><a href="#">Kitchen Partnerships</a></li>
              <li><a href="#">Contact Concierge</a></li>
            </ul>
          </div>
        </div>

        <!-- Bottom Bar -->
        <div class="footer-bottom">
          <div>&copy; 2026 FoodRun Technologies Inc. All rights reserved.</div>
          <div class="footer-credit">Developed by Spaghetti Coders 💖</div>
          <div class="footer-legal">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </div>
    `;
  }
}
