/**
 * FoodRun — Main Application Script (Homepage & Global Coordination)
 * 
 * Purpose:
 * Connects the user interface (DOM) with background data services.
 * Coordinates:
 * 1. Navigation & Admin Bar initialization
 * 2. Shopping Cart drawer (opening, closing, quantity steppers, subtotal)
 * 3. Category filtering tabs (Burgers, Pizza, Sushi, Pasta, etc.)
 * 4. Search input redirection to search results page
 * 5. Dynamic loading of curated dishes and restaurants from JSON services
 * 6. Interactive promo coupon ("FOODRUN20")
 * 7. Smooth scroll animations
 */

import { categoryService } from './services/category-service.js';
import { foodService } from './services/food-service.js';
import { restaurantService } from './services/restaurant-service.js';
import { cartService } from './services/cart-service.js';
import { initNavbar } from './components/navbar.js';
import { initFooter } from './components/footer.js';
import { initAdminBar } from './components/admin-bar.js';
import { showToast } from './components/toast.js';
import { formatCurrency } from './utils/formatters.js';
import { isWishlisted, toggleWishlist } from './utils/wishlist.js';
import { APP_CONFIG } from './config/api-config.js';

(function () {
  'use strict';

  // ============================================================================
  // SECTION 1: Application Initialization
  // ============================================================================
  function initApp() {
    // 1. Mount universal top navbar and active navigation indicator
    initNavbar('home');

    // 2. Mount footer
    initFooter();

    // 3. Mount admin bar & floating quick hub (only displays if logged in as Admin)
    initAdminBar();

    // 3. Setup individual interactive features
    setupCartDrawer();
    setupMobileNav();
    setupCategoryTabs();
    setupSearchInteractions();
    setupPromoCoupon();
    setupScrollAnimations();

    // 4. Load initial dishes and kitchens from data services
    loadHomepageData();
  }

  // ============================================================================
  // SECTION 2: Shopping Cart Drawer
  // ============================================================================
  function setupCartDrawer() {
    const cartButton = document.getElementById('cartBtn');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartCloseButton = document.getElementById('cartCloseBtn');
    const checkoutButton = document.getElementById('checkoutBtn');
    const cartItemsWrap = document.getElementById('cartItemsWrap');
    const cartTotalAmount = document.getElementById('cartTotalAmount');
    const cartBadge = document.getElementById('cartBadge');

    /**
     * Re-renders the list of items inside the slide-out cart drawer
     */
    function renderCartDrawer() {
      const items = cartService.getItems();
      const totals = cartService.getTotals();

      // Update badge count with a subtle pulse animation
      if (cartBadge) {
        cartBadge.textContent = totals.itemCount;
        cartBadge.classList.remove('bump');
        void cartBadge.offsetWidth; // Trigger DOM reflow to restart CSS animation
        cartBadge.classList.add('bump');
      }

      // Update subtotal price
      if (cartTotalAmount) {
        cartTotalAmount.textContent = formatCurrency(totals.subtotal);
      }

      // Render cart items or show empty message
      if (!cartItemsWrap) return;

      if (!items || items.length === 0) {
        cartItemsWrap.innerHTML = `
          <div style="text-align: center; padding: 48px 0; color: var(--text-muted); font-size: 0.92rem;">
            Your order bag is empty.
          </div>
        `;
        return;
      }

      // Generate HTML for each item in the cart
      cartItemsWrap.innerHTML = items.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${item.name}" class="cart-item-thumb">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">${formatCurrency(item.price * (item.quantity || 1))}</div>
          </div>
          <div class="cart-item-stepper">
            <button class="stepper-btn btn-minus" data-id="${item.id}" aria-label="Decrease quantity">−</button>
            <span class="stepper-num">${item.quantity || 1}</span>
            <button class="stepper-btn btn-plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `).join('');

      // Attach decrease quantity (-) listener
      cartItemsWrap.querySelectorAll('.btn-minus').forEach(button => {
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          const itemId = button.getAttribute('data-id');
          cartService.updateQuantity(itemId, -1);
          renderCartDrawer();
        });
      });

      // Attach increase quantity (+) listener
      cartItemsWrap.querySelectorAll('.btn-plus').forEach(button => {
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          const itemId = button.getAttribute('data-id');
          cartService.updateQuantity(itemId, 1);
          renderCartDrawer();
        });
      });
    }

    /**
     * Opens the slide-out cart drawer
     */
    function openCart(event) {
      if (event && event.preventDefault) event.preventDefault();
      if (cartDrawer && cartOverlay) {
        renderCartDrawer();
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
      }
    }

    /**
     * Closes the slide-out cart drawer
     */
    function closeCart() {
      if (cartDrawer && cartOverlay) {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    }

    // Attach click listeners for opening and closing cart drawer
    if (cartButton) cartButton.addEventListener('click', openCart);
    if (cartCloseButton) cartCloseButton.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // Listen for custom events dispatched when cart updates on any page
    window.addEventListener('foodrun:cart-updated', renderCartDrawer);

    // Checkout button inside cart drawer
    if (checkoutButton) {
      checkoutButton.addEventListener('click', () => {
        const items = cartService.getItems();
        if (!items || items.length === 0) {
          showToast('Your order bag is empty. Add a dish to proceed.', 'info');
          return;
        }
        window.location.href = 'pages/checkout/index.html';
      });
    }

    // Initial render of cart drawer
    renderCartDrawer();
  }

  // ============================================================================
  // SECTION 3: Mobile Navigation Drawer
  // ============================================================================
  function setupMobileNav() {
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileNav = document.getElementById('mobileNav');
    const mobileNavClose = document.getElementById('mobileNavClose');
    const mobileNavOverlay = document.getElementById('mobileNavOverlay');

    function openMobileNav() {
      if (mobileNav && mobileNavOverlay) {
        mobileNav.classList.add('active');
        mobileNavOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    }

    function closeMobileNav() {
      if (mobileNav && mobileNavOverlay) {
        mobileNav.classList.remove('active');
        mobileNavOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    }

    if (mobileToggle) {
      mobileToggle.addEventListener('click', (event) => {
        if (event && event.preventDefault) event.preventDefault();
        openMobileNav();
      });
    }

    if (mobileNavClose) {
      mobileNavClose.addEventListener('click', (event) => {
        if (event && event.preventDefault) event.preventDefault();
        closeMobileNav();
      });
    }

    if (mobileNavOverlay) {
      mobileNavOverlay.addEventListener('click', (event) => {
        if (event && event.preventDefault) event.preventDefault();
        closeMobileNav();
      });
    }

    // When clicking any link inside the mobile drawer, close the drawer smoothly
    if (mobileNav) {
      mobileNav.addEventListener('click', (event) => {
        const clickedLink = event.target.closest('a');
        if (clickedLink) {
          closeMobileNav();
        }
      });
    }

    // Close drawers on Escape key
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMobileNav();
        const cartDrawer = document.getElementById('cartDrawer');
        const cartOverlay = document.getElementById('cartOverlay');
        if (cartDrawer) cartDrawer.classList.remove('active');
        if (cartOverlay) cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // ============================================================================
  // SECTION 4: Category Filtering Tabs
  // ============================================================================
  function setupCategoryTabs() {
    const categoryButtons = document.querySelectorAll('.category-item');
    if (!categoryButtons.length) return;

    /**
     * Filters visible dish cards on the homepage by category
     * @param {string} selectedCategory - Category slug or ID ('all', 'burgers', etc.)
     */
    function filterDishesByCategory(selectedCategory) {
      const dishCards = document.querySelectorAll('.dishes-grid .dish-card');
      dishCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        const cardCatId = card.getAttribute('data-category-id');
        if (selectedCategory === 'all' || cardCategory === selectedCategory || cardCatId === selectedCategory) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    }

    // Add click event to each category tab
    categoryButtons.forEach(button => {
      button.onclick = () => {
        const selectedCategory = button.getAttribute('data-category');

        // Update active class state on buttons
        categoryButtons.forEach(btn => {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        });
        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');

        // Filter the dish cards
        filterDishesByCategory(selectedCategory);
      };
    });
  }

  // ============================================================================
  // SECTION 5: Search Interactions & Navigation
  // ============================================================================
  function setupSearchInteractions() {
    const heroSearchInput = document.getElementById('heroSearchInput');
    const heroSearchButton = document.getElementById('heroSearchBtn');
    const navSearchTrigger = document.getElementById('navSearchTrigger');

    /**
     * Redirects to the search page with the user's search query
     */
    function performSearch() {
      if (!heroSearchInput) return;
      const searchKeyword = heroSearchInput.value.trim();

      if (searchKeyword) {
        window.location.href = `pages/food/search.html?q=${encodeURIComponent(searchKeyword)}`;
      } else {
        window.location.href = 'pages/food/search.html';
      }
    }

    if (heroSearchButton) {
      heroSearchButton.addEventListener('click', performSearch);
    }

    if (heroSearchInput) {
      heroSearchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          performSearch();
        }
      });
    }

    // Navbar search icon scrolls down to hero search bar and focuses it
    if (navSearchTrigger && heroSearchInput) {
      navSearchTrigger.addEventListener('click', (event) => {
        if (event && event.preventDefault) event.preventDefault();
        heroSearchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => heroSearchInput.focus(), 350);
      });
    }

    // Smooth scroll for anchor links with offset compensation for the fixed header
    document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav-links a[href^="#"]').forEach(link => {
      link.addEventListener('click', (event) => {
        const targetHash = link.getAttribute('href');
        if (!targetHash || targetHash === '#') return;

        const targetElement = document.getElementById(targetHash.slice(1));
        if (targetElement) {
          event.preventDefault();
          const navbarHeight = document.querySelector('.navbar')?.offsetHeight || 72;
          const adminBarHeight = document.getElementById('adminTopBar')?.offsetHeight || 0;
          const totalHeaderOffset = navbarHeight + adminBarHeight + 12;

          const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - totalHeaderOffset;
          window.scrollTo({ top: Math.max(0, targetPosition), behavior: 'smooth' });
        }
      });
    });
  }

  // ============================================================================
  // SECTION 6: Promo Coupon Code (Claim Offer)
  // ============================================================================
  function setupPromoCoupon() {
    const claimOfferButton = document.getElementById('claimOfferBtn');
    if (!claimOfferButton) return;

    claimOfferButton.addEventListener('click', () => {
      const promoCode = 'FOODRUN20';
      cartService.applyCoupon(promoCode);

      // Attempt to copy code to clipboard
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(promoCode).catch(() => {});
      }

      // Visual button feedback
      claimOfferButton.textContent = '✓ 20% Applied!';
      claimOfferButton.style.backgroundColor = 'var(--color-success, #34D399)';
      claimOfferButton.style.color = '#0E1420';

      showToast('🎉 Promo code FOODRUN20 activated! 20% discount applied to your order bag.', 'success');

      setTimeout(() => {
        claimOfferButton.textContent = 'Claim Offer';
        claimOfferButton.style.backgroundColor = '';
        claimOfferButton.style.color = '';
      }, 2500);

      // Scroll smoothly down to the dishes menu
      const dishesSection = document.getElementById('dishes');
      if (dishesSection) {
        dishesSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // ============================================================================
  // SECTION 7: Dynamic Data Loading (Dishes & Restaurants)
  // ============================================================================

  /**
   * Binds click events to Dish Cards (View Details & Add to Cart)
   * @param {HTMLElement} containerElement 
   */
  function bindDishCardEvents(containerElement) {
    if (!containerElement) return;

    // 1. '+ Add' button adds dish to the cart
    containerElement.querySelectorAll('.btn-add').forEach(button => {
      button.addEventListener('click', (event) => {
        event.stopPropagation(); // Don't trigger the card's navigation click
        const card = button.closest('.dish-card');
        if (!card) return;

        const dishItem = {
          id: card.getAttribute('data-id'),
          name: card.getAttribute('data-name') || card.querySelector('.dish-title')?.textContent || 'Dish',
          price: parseFloat(card.getAttribute('data-price')) || 0,
          image: card.getAttribute('data-image') || 'assets/images/dish-1.jpg',
          restaurantId: card.getAttribute('data-restaurant-id') || '',
          restaurantName: card.getAttribute('data-restaurant-name') || 'FoodRun Kitchen'
        };

        // Add to cart service
        cartService.addItem(dishItem, 1);

        // Visual feedback on button
        const previousButtonText = button.textContent;
        button.textContent = '✓ Added';
        button.style.backgroundColor = 'var(--color-success, #34D399)';
        button.style.color = '#0E1420';
        button.style.borderColor = 'var(--color-success, #34D399)';

        setTimeout(() => {
          button.textContent = previousButtonText;
          button.style.backgroundColor = '';
          button.style.color = '';
          button.style.borderColor = '';
        }, 1200);

        showToast(`Added ${dishItem.name} to order bag!`, 'success');
      });
    });

    // 2. Heart button toggles dish in wishlist
    containerElement.querySelectorAll('.btn-wishlist-heart').forEach(button => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const card = button.closest('.dish-card');
        const dishId = button.dataset.id || card?.getAttribute('data-id');
        if (!dishId) return;

        const { added } = toggleWishlist(dishId);
        button.classList.toggle('active', added);
        button.textContent = added ? '❤️' : '🤍';
        showToast(added ? 'Added to Favorites!' : 'Removed from Favorites', added ? 'success' : 'info');
      });
    });

    // 3. Clicking anywhere else on the dish card opens dish details
    containerElement.querySelectorAll('.dish-card').forEach(card => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', (event) => {
        if (event.target.closest('.btn-add') || event.target.closest('.btn-wishlist-heart') || event.target.closest('.admin-edit-badge')) {
          return;
        }
        const dishId = card.getAttribute('data-id') || 'dish-1';
        window.location.href = `pages/food/details.html?id=${dishId}`;
      });
    });
  }

  /**
   * Loads dishes and restaurants asynchronously using the services
   */
  async function loadHomepageData() {
    const initialDishesGrid = document.querySelector('.dishes-grid');
    if (initialDishesGrid) {
      bindDishCardEvents(initialDishesGrid);
    }

    const restaurantsWrap = document.querySelector('.restaurants-grid');

    try {
      // Fetch categories, foods, and (if section exists) restaurants concurrently
      const [categoriesList, foodsList, restaurantsList] = await Promise.all([
        categoryService.getAll({ activeOnly: true }),
        foodService.getAll(),
        restaurantsWrap ? restaurantService.getAll({ pageSize: 6 }) : Promise.resolve([])
      ]);

      // 1. Populate Category Scroll Bar dynamically
      const categoryIdToSlugMap = {};
      if (Array.isArray(categoriesList) && categoriesList.length > 0) {
        categoriesList.forEach(c => {
          if (c.id && c.slug) categoryIdToSlugMap[c.id] = c.slug;
        });

        const scrollContainer = document.querySelector('.categories-scroll');
        if (scrollContainer) {
          const currentActive = scrollContainer.querySelector('.category-item.active')?.getAttribute('data-category') || 'all';

          let html = `
            <button class="category-item ${currentActive === 'all' ? 'active' : ''}" data-category="all" role="tab" aria-selected="${currentActive === 'all'}">
              <span>All</span>
            </button>
          `;

          html += categoriesList.map(cat => {
            const catKey = cat.slug || String(cat.id);
            const isSelected = currentActive === catKey || currentActive === String(cat.id);
            const thumbHtml = cat.image
              ? `<img src="${cat.image}" alt="${cat.name}" class="category-thumb" onerror="this.style.display='none';">`
              : (cat.icon ? `<span class="category-icon" style="font-size: 1.25rem; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px;">${cat.icon}</span>` : '');

            return `
              <button class="category-item ${isSelected ? 'active' : ''}" data-category="${catKey}" data-category-id="${cat.id}" role="tab" aria-selected="${isSelected}">
                ${thumbHtml}
                <span>${cat.name}</span>
              </button>
            `;
          }).join('');

          scrollContainer.innerHTML = html;
          setupCategoryTabs();
        }
      }

      // 2. Populate Dishes Grid
      if (Array.isArray(foodsList) && foodsList.length > 0 && initialDishesGrid) {
        initialDishesGrid.innerHTML = foodsList.slice(0, 12).map(dish => {
          const categorySlug = dish.categorySlug || categoryIdToSlugMap[dish.categoryId] || 'all';
          const image = dish.image || 'assets/images/dish-1.jpg';
          const fav = isWishlisted(dish.id);
          return `
            <article class="dish-card" data-id="${dish.id}" data-category="${categorySlug}" data-category-id="${dish.categoryId || ''}" data-name="${dish.name}" data-price="${dish.price}" data-image="${image}" data-restaurant-id="${dish.restaurantId || ''}" data-restaurant-name="${dish.restaurantName || ''}">
              <div class="dish-thumb-wrap">
                <img src="${image}" alt="${dish.name}" class="dish-thumb" loading="lazy">
                <button type="button" class="btn-wishlist-heart ${fav ? 'active' : ''}" data-id="${dish.id}" aria-label="Toggle favorite">${fav ? '❤️' : '🤍'}</button>
              </div>
              <div class="dish-content">
                <h3 class="dish-title">${dish.name}</h3>
                <p class="dish-desc">${dish.description || ''}</p>
                <div class="dish-footer-row">
                  <span class="dish-price">${formatCurrency(dish.price)}</span>
                  <button class="btn-add" type="button" aria-label="Add ${dish.name} to cart">+ Add</button>
                </div>
              </div>
            </article>
          `;
        }).join('');

        // Re-bind click and cart events to the newly generated cards
        bindDishCardEvents(initialDishesGrid);

        // Keep active category filter applied
        const activeCategoryButton = document.querySelector('.category-item.active');
        const activeCategory = activeCategoryButton ? activeCategoryButton.getAttribute('data-category') : 'all';
        if (activeCategory !== 'all') {
          const dishCards = initialDishesGrid.querySelectorAll('.dish-card');
          dishCards.forEach(card => {
            card.style.display = (card.getAttribute('data-category') === activeCategory) ? 'flex' : 'none';
          });
        }
      } else if (initialDishesGrid) {
        initialDishesGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 48px 16px; color: var(--text-muted);">
            <div style="font-size: 2.2rem; margin-bottom: 8px;">🍽️</div>
            <p style="font-size: 1.05rem; color: var(--text-primary); font-weight: 700; margin-bottom: 4px;">Dishes Ready for API</p>
            <p style="font-size: 0.86rem; color: var(--text-muted);">Start your backend API server to stream live menu items from <code>${APP_CONFIG.API_BASE_URL}/foods</code></p>
          </div>
        `;
      }

      // 3. Populate Restaurants Grid (if present on page)
      if (Array.isArray(restaurantsList) && restaurantsList.length > 0 && restaurantsWrap) {
        restaurantsWrap.innerHTML = restaurantsList.slice(0, 6).map(restaurant => {
          const deliveryTimeText = restaurant.deliveryTime || '25-35 min';
          const fee = Number(restaurant.deliveryFee || 0);
          const feeText = fee === 0 ? 'Free Delivery' : `$${fee.toFixed(2)} Delivery`;
          return `
          <article class="restaurant-card" data-id="${restaurant.id}">
            <div class="restaurant-thumb-wrap">
              <img src="${restaurant.image || 'assets/images/restaurant-1.jpg'}" alt="${restaurant.name}" class="restaurant-thumb" loading="lazy">
            </div>
            <div class="restaurant-body">
              <div class="restaurant-header-row">
                <h3 class="restaurant-name">${restaurant.name}</h3>
                <span class="rating-badge">★ ${restaurant.rating}</span>
              </div>
              <div class="restaurant-cuisine">${restaurant.cuisine}</div>
              <div class="restaurant-meta">
                <span>${deliveryTimeText}</span>
                <span class="fee-tag ${fee === 0 ? 'free' : ''}">
                  ${feeText}
                </span>
              </div>
            </div>
          </article>
        `;
        }).join('');

        restaurantsWrap.querySelectorAll('.restaurant-card').forEach(card => {
          card.style.cursor = 'pointer';
          card.addEventListener('click', () => {
            const restaurantId = card.getAttribute('data-id');
            window.location.href = `pages/restaurants/details.html?id=${restaurantId}`;
          });
        });
      }

      // Refresh admin badges if currently logged in as admin
      initAdminBar();

    } catch (error) {
      console.warn('[main.js] API server connection waiting:', error.message);
      if (initialDishesGrid) {
        initialDishesGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 48px 16px; color: var(--text-muted);">
            <div style="font-size: 2.2rem; margin-bottom: 8px;">🔌</div>
            <p style="font-size: 1.05rem; color: var(--text-primary); font-weight: 700; margin-bottom: 4px;">Ready to Connect with API</p>
            <p style="font-size: 0.86rem; color: var(--text-muted);">Configure and start your backend server at <code>${APP_CONFIG.API_BASE_URL}</code></p>
          </div>
        `;
      }
    }
  }

  // ============================================================================
  // SECTION 8: Scroll Reveal Animations
  // ============================================================================
  function setupScrollAnimations() {
    const userPrefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!userPrefersReducedMotion && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-scroll-ready');

      const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.08,
        rootMargin: '0px 0px -30px 0px'
      });

      document.querySelectorAll('.reveal-on-scroll').forEach(element => {
        scrollObserver.observe(element);
      });
    } else {
      // If motion is reduced or observer unsupported, immediately show all elements
      document.querySelectorAll('.reveal-on-scroll').forEach(element => {
        element.classList.add('is-revealed');
      });
    }
  }

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
