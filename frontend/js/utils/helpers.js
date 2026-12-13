/**
 * FoodRun — Utility Helpers
 * 
 * Purpose: Provides helper functions for relative paths, URL parameters, and debouncing.
 */

/**
 * Calculates the relative base path to the root directory depending on current page folder depth.
 * Example:
 * - On 'index.html' -> returns ''
 * - Inside 'pages/' -> returns '../'
 * - Inside 'pages/account/' or 'pages/admin/' -> returns '../../'
 * @returns {string} Relative path prefix (e.g. '../../')
 */
export function getBasePath() {
  // If an explicit depth is set in a <meta name="app-root-depth"> tag, use it
  const metaDepthTag = document.querySelector('meta[name="app-root-depth"]');
  if (metaDepthTag) {
    return metaDepthTag.getAttribute('content') || '';
  }

  // Otherwise, inspect current browser URL path
  const currentPath = window.location.pathname.replace(/\\/g, '/');

  // Check two levels deep (pages/admin/, pages/restaurants/, etc.)
  if (
    currentPath.includes('/pages/admin/') ||
    currentPath.includes('/pages/restaurants/') ||
    currentPath.includes('/pages/food/') ||
    currentPath.includes('/pages/cart/') ||
    currentPath.includes('/pages/checkout/') ||
    currentPath.includes('/pages/auth/') ||
    currentPath.includes('/pages/account/')
  ) {
    return '../../';
  }

  // Check one level deep (pages/)
  if (currentPath.includes('/pages/')) {
    return '../';
  }

  // Root level (index.html)
  return '';
}

/**
 * Resolves a relative path to ensure links and assets work from any page folder depth.
 * Example: resolvePath('assets/images/dish-1.jpg') -> '../../assets/images/dish-1.jpg'
 * @param {string} relativePath 
 * @returns {string} Correctly prefixed path
 */
export function resolvePath(relativePath) {
  if (!relativePath) return '';

  // Skip absolute web URLs, data URIs, or hash anchors
  if (
    relativePath.startsWith('http://') ||
    relativePath.startsWith('https://') ||
    relativePath.startsWith('data:') ||
    relativePath.startsWith('#')
  ) {
    return relativePath;
  }

  // Already prefixed with relative traversal
  if (relativePath.startsWith('../')) {
    return relativePath;
  }

  // Clean any leading slash and prepend base path
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const basePrefix = getBasePath();
  return `${basePrefix}${cleanPath}`;
}

/**
 * Extracts URL query parameters into an easy-to-use JavaScript object.
 * Example: "?q=burger&cat=all" -> { q: 'burger', cat: 'all' }
 * @returns {Object} Key-value pairs of URL parameters
 */
export function getQueryParams() {
  const resultParams = {};
  const searchParams = new URLSearchParams(window.location.search);
  
  for (const [key, value] of searchParams.entries()) {
    resultParams[key] = value;
  }

  return resultParams;
}

/**
 * Debounce helper: Delays function execution until after user stops typing
 * Useful for search inputs so we don't trigger searches on every keystroke.
 * @param {Function} callbackFunction - The function to run
 * @param {number} delayMilliseconds - Delay before execution (default 250ms)
 * @returns {Function}
 */
export function debounce(callbackFunction, delayMilliseconds = 250) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      callbackFunction.apply(this, args);
    }, delayMilliseconds);
  };
}

/**
 * Generates an SVG + CSS circular default avatar (no image files) distinct for Admin, Courier, and Customer users.
 */
export function getAvatarHtml(user, size = 36) {
  const role = String(user?.role || 'customer').toLowerCase();
  const isAdmin = role === 'admin';
  const isCourier = role === 'courier';

  const bg = isAdmin
    ? 'linear-gradient(135deg, #F59E0B, #EA580C)'
    : isCourier
    ? 'linear-gradient(135deg, #10B981, #059669)'
    : 'linear-gradient(135deg, #3B82F6, #6366F1)';

  const border = isAdmin
    ? '2px solid rgba(251, 191, 36, 0.75)'
    : '1.5px solid rgba(255, 255, 255, 0.18)';

  const iconSize = Math.round(size * 0.54);

  const svg = isAdmin
    ? `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>`
    : isCourier
    ? `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`
    : `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;

  return `<span aria-label="${isAdmin ? 'Admin Avatar' : 'User Avatar'}" style="width: ${size}px; height: ${size}px; border-radius: 50%; background: ${bg}; border: ${border}; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.25);">${svg}</span>`;
}

/**
 * Escapes HTML special characters before interpolating untrusted text into innerHTML.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Wires Show/Hide password visibility toggle buttons across auth forms.
 */
export function initPasswordToggles(iconSize = 16) {
  const eyeOpenSvg = `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
  const eyeSlashSvg = `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

  document.querySelectorAll('.password-toggle-label-btn, .password-toggle-inner-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const input = document.getElementById(targetId);
      if (!input) return;

      const isShowing = input.type === 'text';
      input.type = isShowing ? 'password' : 'text';

      document.querySelectorAll(`[data-target="${targetId}"]`).forEach(el => {
        const iconSpan = el.querySelector('.eye-icon');
        const textSpan = el.querySelector('.toggle-text');
        if (iconSpan && textSpan) {
          iconSpan.innerHTML = isShowing ? eyeOpenSvg : eyeSlashSvg;
          textSpan.textContent = isShowing ? 'Show' : 'Hide';
        } else {
          el.innerHTML = isShowing ? eyeOpenSvg : eyeSlashSvg;
        }
      });
    });
  });
}
