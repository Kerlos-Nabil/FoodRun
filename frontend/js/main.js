/**
 * FoodRun — Premium Dark Interactions & Motion
 * Lightweight, resilient, accessible, performance-focused Vanilla JavaScript
 * Operates flawlessly across both local static servers and direct file navigation.
 */

(function () {
  'use strict';

  function init() {
    // --------------------------------------------------------------------------
    // DOM References
    // --------------------------------------------------------------------------
    const cartBtn = document.getElementById('cartBtn');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartCloseBtn = document.getElementById('cartCloseBtn');
    const cartBadge = document.getElementById('cartBadge');
    const cartItemsWrap = document.getElementById('cartItemsWrap');
    const cartTotalAmount = document.getElementById('cartTotalAmount');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Mobile Nav References
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileNav = document.getElementById('mobileNav');
    const mobileNavClose = document.getElementById('mobileNavClose');
    const mobileNavOverlay = document.getElementById('mobileNavOverlay');

    // Search & Navigation
    const navSearchTrigger = document.getElementById('navSearchTrigger');
    const heroSearchInput = document.getElementById('heroSearchInput');
    const heroSearchBtn = document.getElementById('heroSearchBtn');
    const categoryItems = document.querySelectorAll('.category-item');
    const dishCards = document.querySelectorAll('.dish-card');
    const restaurantCards = document.querySelectorAll('.restaurant-card');

    // Toast Container
    let toastWrap = document.getElementById('toastWrap');
    if (!toastWrap) {
      toastWrap = document.createElement('div');
      toastWrap.id = 'toastWrap';
      toastWrap.className = 'toast-wrap';
      document.body.appendChild(toastWrap);
    }

    function showToast(message, type = 'success') {
      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;
      toast.style.cssText = `
        background: var(--bg-card);
        color: var(--text-primary);
        border: 1px solid var(--border-subtle);
        border-left: 3px solid var(--color-accent);
        border-radius: var(--radius-sm);
        padding: 12px 18px;
        margin-bottom: 8px;
        box-shadow: var(--shadow-card);
        font-size: 0.88rem;
        display: flex;
        align-items: center;
        gap: 8px;
        animation: toastIn 0.3s ease;
      `;
      toast.innerHTML = `<span>✓</span> <span>${message}</span>`;
      toastWrap.appendChild(toast);

      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }

    // --------------------------------------------------------------------------
    // User Session & Auth UI Sync
    // --------------------------------------------------------------------------
    function getActiveUser() {
      try {
        const raw = localStorage.getItem('foodrun_active_user') || localStorage.getItem('active_user');
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }

    function attachAdminBadges() {
      const user = getActiveUser();
      if (!user || user.role !== 'admin') return;

      // 1. Badges on dishes
      document.querySelectorAll('.dish-card').forEach(card => {
        if (!card.querySelector('.admin-edit-badge')) {
          const badge = document.createElement('a');
          badge.className = 'admin-edit-badge';
          const id = card.getAttribute('data-id') || 'dish-1';
          badge.href = `pages/admin/product-form.html?id=${id}`;
          badge.style.cssText = `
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
            transition: transform 0.2s, background 0.2s;
          `;
          badge.innerHTML = `✏️ Edit Dish`;
          badge.addEventListener('click', (e) => e.stopPropagation());
          card.style.position = 'relative';
          card.appendChild(badge);
        }
      });

      // 2. Badges on restaurants
      document.querySelectorAll('.restaurant-card').forEach(card => {
        if (!card.querySelector('.admin-kitchen-badge')) {
          const badge = document.createElement('a');
          badge.className = 'admin-kitchen-badge';
          badge.href = `pages/admin/restaurants.html`;
          badge.style.cssText = `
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
          badge.innerHTML = `⚙️ Manage Kitchen`;
          badge.addEventListener('click', (e) => e.stopPropagation());
          card.style.position = 'relative';
          card.appendChild(badge);
        }
      });
    }

    function updateAuthUI() {
      try {
        const user = getActiveUser();
        const navAuthBtn = document.getElementById('navAuthBtn');
        const navAdminLink = document.getElementById('navAdminLink');
        const mobileAdminLink = document.getElementById('mobileAdminLink');

        let adminTopBar = document.getElementById('adminTopBar');
        let adminFloatingHub = document.getElementById('adminFloatingHub');

        if (user && user.role === 'admin') {
          document.body.classList.add('has-admin-bar');

          // 1. Persistent Sticky Admin Control Bar across top of live site
          if (!adminTopBar) {
            adminTopBar = document.createElement('div');
            adminTopBar.id = 'adminTopBar';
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
                <span style="background: var(--color-accent); color: #FFF; font-weight: 800; padding: 2px 8px; border-radius: var(--radius-full); font-size: 0.72rem; letter-spacing: 0.04em;">ADMINISTRATOR ACTIVE</span>
                <span style="color: var(--text-primary); font-weight: 600;">Signed in as <strong>admin@gmail.com</strong></span>
              </div>
              <div style="display: flex; gap: 14px; align-items: center; flex-wrap: wrap;">
                <a href="pages/admin/index.html" style="color: var(--color-accent-highlight); font-weight: 700; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                  <span>📊</span> <span>Admin Dashboard</span>
                </a>
                <a href="pages/admin/products.html" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                  <span>🍲</span> <span>Manage Dishes</span>
                </a>
                <a href="pages/admin/product-form.html" style="color: #34D399; font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                  <span>➕</span> <span>Add Dish</span>
                </a>
                <a href="pages/admin/restaurants.html" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                  <span>🏪</span> <span>Kitchens</span>
                </a>
                <a href="pages/admin/categories.html" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                  <span>🏷️</span> <span>Categories</span>
                </a>
                <a href="pages/admin/orders.html" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                  <span>📦</span> <span>Orders</span>
                </a>
                <a href="pages/admin/users.html" style="color: var(--text-primary); font-weight: 600; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                  <span>👥</span> <span>Users</span>
                </a>
                <button id="adminQuickLogoutBtn" type="button" style="background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.4); color: #F87171; border-radius: var(--radius-sm); padding: 4px 12px; font-size: 0.78rem; font-weight: 600; cursor: pointer;">
                  Log Out
                </button>
              </div>
            `;
            document.body.prepend(adminTopBar);

            const logoutBtn = document.getElementById('adminQuickLogoutBtn');
            if (logoutBtn) {
              logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('active_user');
                localStorage.removeItem('foodrun_active_user');
                document.body.classList.remove('has-admin-bar');
                window.location.reload();
              });
            }
          } else {
            adminTopBar.style.display = 'flex';
          }

          // 2. Floating Quick Action Hub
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
            `;
            adminFloatingHub.innerHTML = `
              <span style="font-size: 0.8rem; font-weight: 700; color: var(--color-accent-highlight); display: flex; align-items: center; gap: 4px;">
                ⚡ Admin Mode
              </span>
              <a href="pages/admin/product-form.html" class="btn-primary" style="padding: 6px 12px; font-size: 0.78rem; border-radius: var(--radius-full); text-decoration: none;">
                ➕ Add Dish
              </a>
              <a href="pages/admin/index.html" class="btn-secondary" style="padding: 6px 12px; font-size: 0.78rem; border-radius: var(--radius-full); text-decoration: none;">
                Dashboard
              </a>
            `;
            document.body.appendChild(adminFloatingHub);
          } else {
            adminFloatingHub.style.display = 'flex';
          }

          if (navAdminLink) navAdminLink.style.display = 'block';
          if (mobileAdminLink) mobileAdminLink.style.display = 'block';

          if (navAuthBtn) {
            navAuthBtn.href = 'pages/admin/index.html';
            navAuthBtn.innerHTML = `
              <span style="display: flex; align-items: center; gap: 6px; color: var(--color-accent-highlight); font-weight: 700;">
                <span>⚡</span>
                <span>Administrator</span>
              </span>
            `;
          }

          // Attach direct edit badges
          attachAdminBadges();
        } else {
          document.body.classList.remove('has-admin-bar');
          if (adminTopBar) adminTopBar.style.display = 'none';
          if (adminFloatingHub) adminFloatingHub.style.display = 'none';
          if (navAdminLink) navAdminLink.style.display = 'none';
          if (mobileAdminLink) mobileAdminLink.style.display = 'none';
          document.querySelectorAll('.admin-edit-badge, .admin-kitchen-badge').forEach(b => b.remove());

          if (user && navAuthBtn) {
            navAuthBtn.href = 'pages/account/profile.html';
            navAuthBtn.innerHTML = `
              <span style="display: flex; align-items: center; gap: 6px;">
                <span>👤</span>
                <span>${user.fullName ? user.fullName.split(' ')[0] : 'Account'}</span>
              </span>
            `;
          } else if (navAuthBtn) {
            navAuthBtn.href = 'pages/auth/login.html';
            navAuthBtn.textContent = 'Sign In';
          }
        }
      } catch (e) {
        // Safe fallback
      }
    }

    updateAuthUI();
    window.addEventListener('foodrun:auth-changed', updateAuthUI);

    // --------------------------------------------------------------------------
    // Scroll Reveals (Guaranteed Visible by Default)
    // --------------------------------------------------------------------------
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('js-scroll-ready');

      const observerOptions = {
        root: null,
        rootMargin: '0px 0px -30px 0px',
        threshold: 0.08
      };

      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, observerOptions);

      document.querySelectorAll('.reveal-on-scroll').forEach(el => {
        revealObserver.observe(el);
      });
    } else {
      document.querySelectorAll('.reveal-on-scroll').forEach(el => {
        el.classList.add('is-revealed');
      });
    }

    // --------------------------------------------------------------------------
    // Unified Cart Storage & Calculations
    // --------------------------------------------------------------------------
    const CART_KEY = 'foodrun_cart';

    function getCartItems() {
      try {
        const raw = localStorage.getItem(CART_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}

      // Default initial order item if cart is empty
      const defaultCart = [
        {
          id: 'dish-1',
          name: 'Wagyu Truffle Smash',
          price: 16.50,
          quantity: 1,
          image: 'assets/images/dish-1.jpg',
          restaurantId: 'rest-1',
          restaurantName: 'The Truffle Room'
        }
      ];
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(defaultCart));
      } catch (e) {}
      return defaultCart;
    }

    function saveCartItems(items) {
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
        window.dispatchEvent(new CustomEvent('foodrun:cart-updated', { detail: { items } }));
      } catch (e) {}
    }

    function renderCart() {
      const items = getCartItems();
      const totalCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
      const subtotal = items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);

      if (cartBadge) {
        cartBadge.textContent = totalCount;
        cartBadge.classList.remove('bump');
        void cartBadge.offsetWidth;
        cartBadge.classList.add('bump');
      }

      if (cartTotalAmount) {
        cartTotalAmount.textContent = `$${subtotal.toFixed(2)}`;
      }

      if (cartItemsWrap) {
        if (items.length === 0) {
          cartItemsWrap.innerHTML = `
            <div style="text-align: center; padding: 48px 0; color: var(--text-muted); font-size: 0.92rem;">
              Your order bag is empty.
            </div>
          `;
        } else {
          cartItemsWrap.innerHTML = items.map(item => `
            <div class="cart-item" data-id="${item.id}">
              <img src="${item.image}" alt="${item.name}" class="cart-item-thumb">
              <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${(item.price * (item.quantity || 1)).toFixed(2)}</div>
              </div>
              <div class="cart-item-stepper">
                <button class="stepper-btn btn-minus" data-id="${item.id}" aria-label="Decrease quantity">−</button>
                <span class="stepper-num">${item.quantity || 1}</span>
                <button class="stepper-btn btn-plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
              </div>
            </div>
          `).join('');

          cartItemsWrap.querySelectorAll('.btn-minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
              const id = e.currentTarget.getAttribute('data-id');
              const cart = getCartItems();
              const item = cart.find(i => i.id === id);
              if (item) {
                item.quantity -= 1;
                if (item.quantity <= 0) {
                  const filtered = cart.filter(i => i.id !== id);
                  saveCartItems(filtered);
                } else {
                  saveCartItems(cart);
                }
                renderCart();
              }
            });
          });

          cartItemsWrap.querySelectorAll('.btn-plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
              const id = e.currentTarget.getAttribute('data-id');
              const cart = getCartItems();
              const item = cart.find(i => i.id === id);
              if (item) {
                item.quantity += 1;
                saveCartItems(cart);
                renderCart();
              }
            });
          });
        }
      }
    }

    function openCart() {
      if (cartDrawer && cartOverlay) {
        renderCart();
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    }

    function closeCart() {
      if (cartDrawer && cartOverlay) {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    }

    if (cartBtn) cartBtn.addEventListener('click', openCart);
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // Listen for cart events from other pages or tabs
    window.addEventListener('foodrun:cart-updated', () => {
      renderCart();
    });

    // Add to cart buttons on homepage dishes
    document.querySelectorAll('.btn-add').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = e.currentTarget.closest('.dish-card');
        if (!card) return;

        const id = card.getAttribute('data-id') || 'dish-1';
        const name = card.getAttribute('data-name') || card.querySelector('.dish-title')?.textContent || 'Culinary Dish';
        const price = parseFloat(card.getAttribute('data-price')) || 16.50;
        const image = card.getAttribute('data-image') || 'assets/images/dish-1.jpg';

        const cart = getCartItems();
        const existing = cart.find(i => i.id === id);
        if (existing) {
          existing.quantity = (existing.quantity || 1) + 1;
        } else {
          cart.push({
            id,
            name,
            price,
            quantity: 1,
            image,
            restaurantId: 'rest-1',
            restaurantName: 'The Truffle Room'
          });
        }

        saveCartItems(cart);
        renderCart();
        showToast(`Added ${name} to thermal bag!`, 'success');
      });
    });

    // Checkout button handler in drawer
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        const items = getCartItems();
        if (items.length === 0) {
          showToast('Your cart is empty. Add a dish to proceed.', 'info');
          return;
        }
        window.location.href = 'pages/checkout/index.html';
      });
    }

    // --------------------------------------------------------------------------
    // Mobile Navigation Drawer
    // --------------------------------------------------------------------------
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

    if (mobileToggle) mobileToggle.addEventListener('click', openMobileNav);
    if (mobileNavClose) mobileNavClose.addEventListener('click', closeMobileNav);
    if (mobileNavOverlay) mobileNavOverlay.addEventListener('click', closeMobileNav);
    document.querySelectorAll('.mobile-nav-links a').forEach(link => {
      link.addEventListener('click', closeMobileNav);
    });

    // --------------------------------------------------------------------------
    // Category Tabs Filtering (Homepage Dishes)
    // --------------------------------------------------------------------------
    categoryItems.forEach(item => {
      item.addEventListener('click', () => {
        const category = item.getAttribute('data-category');
        categoryItems.forEach(c => c.classList.remove('active'));
        item.classList.add('active');

        dishCards.forEach(card => {
          const cardCat = card.getAttribute('data-category');
          if (category === 'all' || cardCat === category) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });

    // --------------------------------------------------------------------------
    // Scroll Spy: Dynamic Section Underline
    // --------------------------------------------------------------------------
    const scrollSections = [
      { id: 'hero', nav: document.querySelector('.nav-link[data-section="hero"]') },
      { id: 'categories', nav: document.querySelector('.nav-link[data-section="categories"]') },
      { id: 'restaurants', nav: document.querySelector('.nav-link[data-section="restaurants"]') },
      { id: 'dishes', nav: document.querySelector('.nav-link[data-section="dishes"]') }
    ];

    function updateNavScrollSpy() {
      const headerHeight = (document.querySelector('.navbar')?.offsetHeight || 72) + 
                           (document.getElementById('adminTopBar')?.offsetHeight || 0);
      const probeY = headerHeight + 90;
      let currentSection = 'hero';

      for (let i = 0; i < scrollSections.length; i++) {
        const { id } = scrollSections[i];
        const sec = document.getElementById(id);
        if (sec) {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= probeY && rect.bottom > headerHeight + 20) {
            currentSection = id;
          }
        }
      }

      // If at topmost part of page, hero is always active
      if (window.scrollY < 100) {
        currentSection = 'hero';
      }

      // If at very bottom of document, highlight dishes
      if ((window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 60)) {
        currentSection = 'dishes';
      }

      scrollSections.forEach(({ id, nav }) => {
        if (nav) {
          if (id === currentSection) {
            nav.classList.add('active');
          } else {
            nav.classList.remove('active');
          }
        }
      });
    }

    window.addEventListener('scroll', updateNavScrollSpy, { passive: true });
    updateNavScrollSpy();

    // Smooth scroll for nav anchor links with precise header offset
    document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav-links a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href === '#') return;
        const targetId = href.slice(1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          e.preventDefault();
          scrollSections.forEach(({ id, nav }) => {
            if (nav) {
              if (id === targetId) nav.classList.add('active');
              else nav.classList.remove('active');
            }
          });
          const headerHeight = (document.querySelector('.navbar')?.offsetHeight || 72) + 
                               (document.getElementById('adminTopBar')?.offsetHeight || 0);
          const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
          window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
          closeMobileNav();
        }
      });
    });

    // --------------------------------------------------------------------------
    // Search Interactions
    // --------------------------------------------------------------------------
    function runSearch() {
      if (!heroSearchInput) return;
      const query = heroSearchInput.value.trim();
      if (query) {
        window.location.href = `pages/food/search.html?q=${encodeURIComponent(query)}`;
      } else {
        window.location.href = 'pages/food/search.html';
      }
    }

    if (heroSearchBtn) {
      heroSearchBtn.addEventListener('click', runSearch);
    }

    if (heroSearchInput) {
      heroSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') runSearch();
      });
    }

    // Navbar Quick Search Trigger (Smooth scroll to hero search and focus)
    if (navSearchTrigger && heroSearchInput) {
      navSearchTrigger.addEventListener('click', () => {
        heroSearchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => heroSearchInput.focus(), 350);
      });
    }

    // Restaurant cards click -> restaurant details
    restaurantCards.forEach((card, index) => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', () => {
        const restId = `rest-${(index % 6) + 1}`;
        window.location.href = `pages/restaurants/details.html?id=${restId}`;
      });
    });

    // Dish cards click -> dish details
    dishCards.forEach(card => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-add')) return;
        const id = card.getAttribute('data-id') || 'dish-1';
        window.location.href = `pages/food/details.html?id=${id}`;
      });
    });

    // --------------------------------------------------------------------------
    // Dynamic JSON Data Loading (Supports Backend REST API Switching)
    // --------------------------------------------------------------------------
    const API_CONFIG = {
      dataSource: 'mock', // 'mock' = load local JSON; 'rest' = load from backend REST API
      apiBaseUrl: 'http://localhost:5000/api',
      endpoints: {
        foods: 'data/foods.json',
        restaurants: 'data/restaurants.json'
      },
      restEndpoints: {
        foods: '/foods',
        restaurants: '/restaurants'
      }
    };
    window.FoodRunApiConfig = API_CONFIG;

    function bindDishInteractions(parent) {
      parent.querySelectorAll('.btn-add').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const card = e.currentTarget.closest('.dish-card');
          if (!card) return;

          const id = card.getAttribute('data-id') || 'dish-1';
          const name = card.getAttribute('data-name') || card.querySelector('.dish-title')?.textContent || 'Culinary Dish';
          const price = parseFloat(card.getAttribute('data-price')) || 16.50;
          const image = card.getAttribute('data-image') || 'assets/images/dish-1.jpg';

          const cart = getCartItems();
          const existing = cart.find(i => i.id === id);
          if (existing) {
            existing.quantity = (existing.quantity || 1) + 1;
          } else {
            cart.push({
              id,
              name,
              price,
              quantity: 1,
              image,
              restaurantId: 'rest-1',
              restaurantName: 'The Truffle Room'
            });
          }

          saveCartItems(cart);
          renderCart();
          showToast(`Added ${name} to thermal bag!`, 'success');
        });
      });

      parent.querySelectorAll('.dish-card').forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', (e) => {
          if (e.target.closest('.btn-add')) return;
          const id = card.getAttribute('data-id') || 'dish-1';
          window.location.href = `pages/food/details.html?id=${id}`;
        });
      });
    }

    async function loadHomepageData() {
      try {
        const foodsUrl = API_CONFIG.dataSource === 'rest' 
          ? `${API_CONFIG.apiBaseUrl}${API_CONFIG.restEndpoints.foods}` 
          : API_CONFIG.endpoints.foods;
        const restUrl = API_CONFIG.dataSource === 'rest' 
          ? `${API_CONFIG.apiBaseUrl}${API_CONFIG.restEndpoints.restaurants}` 
          : API_CONFIG.endpoints.restaurants;

        const [foodsRes, restsRes] = await Promise.all([
          fetch(foodsUrl),
          fetch(restUrl)
        ]);

        if (foodsRes.ok) {
          const foods = await foodsRes.json();
          if (Array.isArray(foods) && foods.length > 0) {
            const dishesWrap = document.querySelector('.dishes-grid');
            if (dishesWrap) {
              dishesWrap.innerHTML = foods.slice(0, 8).map(dish => `
                <article class="dish-card" data-id="${dish.id}" data-category="${dish.categorySlug || 'burgers'}" data-name="${dish.name}" data-price="${dish.price}" data-image="${dish.image}">
                  <div class="dish-thumb-wrap">
                    <img src="${dish.image}" alt="${dish.name}" class="dish-thumb" loading="lazy">
                  </div>
                  <div class="dish-content">
                    <h3 class="dish-title">${dish.name}</h3>
                    <p class="dish-desc">${dish.description}</p>
                    <div class="dish-footer-row">
                      <span class="dish-price">$${dish.price.toFixed(2)}</span>
                      <button class="btn-add" type="button" aria-label="Add ${dish.name} to cart">+ Add</button>
                    </div>
                  </div>
                </article>
              `).join('');
              bindDishInteractions(dishesWrap);
            }
          }
        }

        if (restsRes.ok) {
          const rests = await restsRes.json();
          if (Array.isArray(rests) && rests.length > 0) {
            const restWrap = document.querySelector('.restaurants-grid');
            if (restWrap) {
              restWrap.innerHTML = rests.slice(0, 6).map(r => `
                <article class="restaurant-card" data-id="${r.id}">
                  <div class="restaurant-thumb-wrap">
                    <img src="${r.image}" alt="${r.name}" class="restaurant-thumb" loading="lazy">
                  </div>
                  <div class="restaurant-body">
                    <div class="restaurant-header-row">
                      <h3 class="restaurant-name">${r.name}</h3>
                      <span class="rating-badge">★ ${r.rating}</span>
                    </div>
                    <div class="restaurant-cuisine">${r.cuisine}</div>
                    <div class="restaurant-meta">
                      <span>${r.deliveryTime}–${r.deliveryTime + 10} min</span>
                      <span class="fee-tag ${r.deliveryFee === 0 ? 'free' : ''}">
                        ${r.deliveryFee === 0 ? 'Free Delivery' : `$${r.deliveryFee.toFixed(2)} Delivery`}
                      </span>
                    </div>
                  </div>
                </article>
              `).join('');

              restWrap.querySelectorAll('.restaurant-card').forEach(card => {
                card.style.cursor = 'pointer';
                card.addEventListener('click', () => {
                  const id = card.getAttribute('data-id');
                  window.location.href = `pages/restaurants/details.html?id=${id}`;
                });
              });
            }
          }
        }

        // Attach admin badges to dynamically loaded cards and update scroll coordinates
        attachAdminBadges();
        updateNavScrollSpy();
      } catch (err) {
        // Fallback: static cards already in HTML remain fully functional
      }
    }

    // Keyboard Accessibility
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCart();
        closeMobileNav();
      }
    });

    // Initial render & data load
    renderCart();
    loadHomepageData();
  }

  // Self-executing whether DOM is already parsed or loading
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
