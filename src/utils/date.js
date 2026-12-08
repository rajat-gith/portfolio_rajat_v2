// "2023-05", "2023-05-14" or an ISO timestamp → "May 2023"
export function formatMonthYear(value) {
  if (!value) return ''
  const s = String(value)
  const m = s.match(/^(\d{4})-(\d{2})/)
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1) : new Date(s)
  if (Number.isNaN(d.getTime())) return s
  return d.toLocaleString('en-US', { month: 'short', year: 'numeric' })
}

// Any date-ish value → "May 14, 2023"
export function formatLongDate(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}
