/**
 * FoodRun — Display Formatters
 * 
 * Purpose: Helper functions that format raw numbers and codes into human-readable text.
 */

/**
 * Format a number as a US currency string.
 * Example: 24.5 -> "$24.50"
 * @param {number|string} amount 
 * @returns {string} Formatted currency
 */
export function formatCurrency(amount) {
  const numericAmount = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  return `$${numericAmount.toFixed(2)}`;
}

/**
 * Format an ISO date string into a user-friendly readable date.
 * Example: "2026-10-15T19:00:00Z" -> "Oct 15, 2026, 7:00 PM"
 * @param {string} dateString 
 * @param {boolean} includeTime 
 * @returns {string} Formatted date
 */
export function formatDate(dateString, includeTime = true) {
  if (!dateString) return 'N/A';

  try {
    const parsedDate = new Date(dateString);
    if (isNaN(parsedDate.getTime())) return dateString;

    const displayOptions = {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    };

    if (includeTime) {
      displayOptions.hour = 'numeric';
      displayOptions.minute = '2-digit';
      displayOptions.hour12 = true;
    }

    return parsedDate.toLocaleDateString('en-US', displayOptions);
  } catch (error) {
    return dateString;
  }
}

/**
 * Maps an order status code to its display label and CSS badge class.
 * Example: 'out_for_delivery' -> { label: 'Out for Delivery', className: 'status-pill status-delivering' }
 * @param {string} rawStatus 
 * @returns {Object}
 */
export function formatOrderStatus(rawStatus) {
  const statusLookup = {
    pending: { label: 'Pending', className: 'status-pill status-pending' },
    preparing: { label: 'Preparing', className: 'status-pill status-preparing' },
    outfordelivery: { label: 'Out for Delivery', className: 'status-pill status-delivering' },
    delivered: { label: 'Delivered', className: 'status-pill status-delivered' },
    cancelled: { label: 'Cancelled', className: 'status-pill status-cancelled' }
  };

  const normalizedKey = String(rawStatus || '').replace(/[^a-z]/gi, '').toLowerCase();
  const match = statusLookup[normalizedKey] || { label: rawStatus || 'Unknown', className: 'status-pill' };
  return { ...match, cssClass: match.className };
}

/**
 * Format delivery duration into a readable range.
 * Example: 25 -> "25–35 min"
 * @param {number} minutes 
 * @returns {string}
 */
export function formatDeliveryTime(minutes) {
  if (!minutes) return '20–30 min';
  return `${minutes}–${minutes + 10} min`;
}
