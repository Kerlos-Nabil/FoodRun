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
