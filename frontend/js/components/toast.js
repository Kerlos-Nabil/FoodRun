/**
 * FoodRun — Toast Notification Component
 * 
 * Purpose: Displays brief popup notifications at the bottom of the screen
 * (e.g., "Added to cart!", "Logged in successfully") that automatically fade away.
 */

/**
 * Show a floating toast alert message
 * @param {string} message - Notification text to display
 * @param {string} type - 'success', 'error', 'accent', or 'info'
 */
export function showToast(message, type = 'info') {
  // Find or create toast container in the DOM
  let toastContainer = document.getElementById('toastWrap');

  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastWrap';
    toastContainer.className = 'toast-wrap';
    toastContainer.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastContainer);
  }

  // Create individual toast element
  const toastElement = document.createElement('div');
  toastElement.className = 'toast-msg';

  // Apply accent color border based on notification type
  if (type === 'success') {
    toastElement.style.borderLeftColor = 'var(--color-success, #34D399)';
  } else if (type === 'error') {
    toastElement.style.borderLeftColor = 'var(--color-danger, #F87171)';
  } else if (type === 'accent') {
    toastElement.style.borderLeftColor = 'var(--color-accent, #FF7043)';
  }

  toastElement.textContent = message;
  toastContainer.appendChild(toastElement);

  // Trigger entrance slide-in animation
  requestAnimationFrame(() => {
    toastElement.classList.add('show');
  });

  // Automatically remove toast after 2.6 seconds
  setTimeout(() => {
    toastElement.classList.remove('show');
    setTimeout(() => {
      toastElement.remove();
    }, 280);
  }, 2600);
}
