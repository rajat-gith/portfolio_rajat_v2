const KEY = 'portfolio_visits'

export function getVisitorCount() {
  const raw = localStorage.getItem(KEY)
  const base = 1241 // seed count so it doesn't start from 0
  if (!raw) {
    const count = base + 1
    localStorage.setItem(KEY, String(count))
    return count
  }
  const count = parseInt(raw, 10) + 1
  localStorage.setItem(KEY, String(count))
  return count
}

export function formatCount(n) {
  return n.toLocaleString('en-US')
}
