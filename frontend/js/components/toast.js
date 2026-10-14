/**
 * FoodRun — Toast Notification Component
 * Shows transient toasts without UI obstruction.
 */

export function showToast(message, type = 'info') {
  let toastWrap = document.getElementById('toastWrap');

  if (!toastWrap) {
    toastWrap = document.createElement('div');
    toastWrap.id = 'toastWrap';
    toastWrap.className = 'toast-wrap';
    toastWrap.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastWrap);
  }

  const toast = document.createElement('div');
  toast.className = 'toast-msg';

  if (type === 'success') {
    toast.style.borderLeftColor = 'var(--color-success)';
  } else if (type === 'error') {
    toast.style.borderLeftColor = '#F87171';
  } else if (type === 'accent') {
    toast.style.borderLeftColor = 'var(--color-accent)';
  }

  toast.textContent = message;
  toastWrap.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 280);
  }, 2600);
}
