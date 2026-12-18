// Shared formatting helpers used across views and components.

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value ?? 0)
}

export function formatPercent(value, total) {
  if (!total) return '0%'
  return `${Math.min(100, Math.round((value / total) * 100))}%`
}

export function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const isToday = date.toDateString() === new Date().toDateString()
  return isToday
    ? date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatDuration(ms) {
  if (ms == null) return ''
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`
}

// Amounts come from the API as strings ("25.00", "-10.000000"); shown with 2 decimals.
export function formatMoney(amount, { signed = false } = {}) {
  const value = Number(amount ?? 0)
  const text = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Math.abs(value))
  if (value < 0) return `−${text}`
  return signed && value > 0 ? `+${text}` : text
}

export function formatDateTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}
