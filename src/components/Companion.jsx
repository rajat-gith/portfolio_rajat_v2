import { useEffect, useRef } from 'react'

// Skip 3D where it would cost more than it gives: reduced motion, data saver,
// very low memory. Those visitors keep the drawn schematic in each stage.
function wants3D() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (navigator.connection?.saveData) return false
  if (navigator.deviceMemory && navigator.deviceMemory < 2) return false
  return true
}

// The fixed, click-through canvas the builder lives in. three.js and the
// figure load in their own chunk once the page is idle, so they never hold up
// the first paint or the content.
export default function Companion() {
  const ref = useRef(null)

  useEffect(() => {
    if (!wants3D()) return
    const html = document.documentElement
    let dispose = null
    let cancelled = false

    const start = () =>
      import('../three/companion.js')
        .then(({ mountCompanion }) => {
          if (cancelled || !ref.current) return
          dispose = mountCompanion(ref.current, {
            onReady: () => html.classList.add('has-3d'),
            onLost: () => html.classList.remove('has-3d'),
          })
        })
        .catch(() => {
          /* chunk failed to load: the schematics stay */
        })

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 1500 })
      : window.setTimeout(start, 400)

    return () => {
      cancelled = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      dispose?.()
      html.classList.remove('has-3d')
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[45]"
    />
  )
}
