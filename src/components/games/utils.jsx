import { useState } from 'react'

// Fisher–Yates; returns a new array.
export function shuffle(items) {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const readNumber = (key) => {
  try {
    const v = localStorage.getItem(key)
    return v === null ? null : Number(v)
  } catch {
    return null
  }
}

// Best score persisted in localStorage. mode: 'higher' or 'lower' is better.
// submit(score) saves it if it beats the current best and returns true if so.
export function useBestScore(key, mode = 'higher') {
  const [best, setBest] = useState(() => readNumber(key))

  const submit = (score) => {
    const isBetter = best === null || (mode === 'higher' ? score > best : score < best)
    if (isBetter) {
      setBest(score)
      try { localStorage.setItem(key, String(score)) } catch { /* storage unavailable */ }
    }
    return isBetter
  }

  return [best, submit]
}

// Small stat tile used by all games.
export function Stat({ label, value }) {
  return (
    <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-4">
      <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">{label}</p>
      <p className="font-display text-2xl text-zinc-800 dark:text-zinc-100">{value ?? '—'}</p>
    </div>
  )
}
