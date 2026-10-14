/**
 * FoodRun — Formatters
 * Formatting utilities for currency, dates, order status, and duration.
 */

export function formatCurrency(amount) {
  const num = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  return `$${num.toFixed(2)}`;
}

export function formatDate(dateString, includeTime = true) {
  if (!dateString) return 'N/A';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;

    const options = {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    };

    if (includeTime) {
      options.hour = 'numeric';
      options.minute = '2-digit';
      options.hour12 = true;
    }

    return d.toLocaleDateString('en-US', options);
  } catch (e) {
    return dateString;
  }
}

export function formatOrderStatus(status) {
  const map = {
    pending: { label: 'Pending', className: 'status-pill status-pending' },
    preparing: { label: 'Preparing', className: 'status-pill status-preparing' },
    out_for_delivery: { label: 'Out for Delivery', className: 'status-pill status-delivering' },
    delivered: { label: 'Delivered', className: 'status-pill status-delivered' },
    cancelled: { label: 'Cancelled', className: 'status-pill status-cancelled' }
  };

  const key = (status || '').toLowerCase().replace(/\s+/g, '_');
  return map[key] || { label: status || 'Unknown', className: 'status-pill' };
}

export function formatDeliveryTime(minutes) {
  if (!minutes) return '20–30 min';
  return `${minutes}–${minutes + 10} min`;
}
