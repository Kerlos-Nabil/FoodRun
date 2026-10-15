/**
 * FoodRun — Path & URL Helpers
 * Resolves asset, page, and data paths reliably across nested directories.
 */

export function getBasePath() {
  // If explicitly defined on a meta tag:
  const metaDepth = document.querySelector('meta[name="app-root-depth"]');
  if (metaDepth) {
    return metaDepth.getAttribute('content') || '';
  }

  // Derive based on pathname relative to 'frontend' or nested 'pages'
  const path = window.location.pathname.replace(/\\/g, '/');
  
  // Count how many directory levels inside 'pages' we are
  if (path.includes('/pages/admin/')) return '../../';
  if (path.includes('/pages/restaurants/')) return '../../';
  if (path.includes('/pages/food/')) return '../../';
  if (path.includes('/pages/cart/')) return '../../';
  if (path.includes('/pages/checkout/')) return '../../';
  if (path.includes('/pages/auth/')) return '../../';
  if (path.includes('/pages/account/')) return '../../';
  if (path.includes('/pages/')) return '../';

  return '';
}

/**
 * Prepend the appropriate base path to any relative resource (e.g. 'data/foods.json' -> '../../data/foods.json')
 */
export function resolvePath(relativePath) {
  if (!relativePath) return '';
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://') || relativePath.startsWith('data:') || relativePath.startsWith('#')) {
    return relativePath;
  }
  if (relativePath.startsWith('../')) {
    return relativePath;
  }
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const base = getBasePath();
  return `${base}${cleanPath}`;
}

/**
 * Extract query parameters from current window URL
 */
export function getQueryParams() {
  const params = {};
  const searchParams = new URLSearchParams(window.location.search);
  for (const [key, value] of searchParams.entries()) {
    params[key] = value;
  }
  return params;
}

/**
 * Debounce utility for inputs/search
 */
export function debounce(fn, delay = 250) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
