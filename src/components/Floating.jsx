import { useEffect, useState } from 'react'
import { getVisitorCount, formatCount } from '../utils/visitors'
import { isApiConfigured } from '../services/api'

// The Ask AI launcher sits in the bottom-right corner when the API is set up.
const backToTopOffset = isApiConfigured ? 'bottom-20' : 'bottom-5'

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed ${backToTopOffset} right-5 z-50 w-11 h-11 rounded-xl bg-accent text-white flex items-center justify-center shadow-lg hover:-translate-y-0.5 transition-all duration-200 btn-click ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-label="Back to top"
    >
      ↑
    </button>
  )
}

export function VisitorBadge() {
  const [count] = useState(() => getVisitorCount())

  return (
    <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-full px-4 py-2 text-xs text-zinc-500 dark:text-zinc-400 shadow-md">
      <span>👀</span>
      <span>{formatCount(count)} visits</span>
    </div>
  )
}
