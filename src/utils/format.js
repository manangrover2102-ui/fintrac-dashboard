// Format number as currency
export const fmt = (n) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD',
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(n)

// Format with cents
export const fmtFull = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

// Get YYYY-MM from a date string
export const getMonthKey = (dateStr) => dateStr.slice(0, 7)

// Get short label like "11/24" from YYYY-MM
export const monthLabel = (key) => key.slice(5) + '/' + key.slice(2, 4)
