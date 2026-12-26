import { useEffect, useState } from 'react'
import { isApiConfigured } from '../services/api'

// The Ask VEDA launcher sits in the bottom-right corner when the API is set up.
const backToTopOffset = isApiConfigured ? 'bottom-[4.5rem]' : 'bottom-5'

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`fixed ${backToTopOffset} right-5 z-50 h-10 px-3 border border-ink/40 bg-light-bg/90 dark:bg-dark-bg/90 backdrop-blur font-mono text-[10px] uppercase tracking-[0.14em] text-ink hover:border-accent hover:text-accent transition-all duration-200 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={{ borderRadius: 3 }}
      aria-label="Back to top"
    >
      ↑ Sheet 00
    </button>
  )
}
