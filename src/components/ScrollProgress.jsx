import { useEffect, useState } from 'react'

export default function ScrollProgress() {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const update = () => {
      const el = document.documentElement
      const percent = (window.scrollY / (el.scrollHeight - el.clientHeight)) * 100
      setWidth(Math.min(percent, 100))
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <div
      id="scroll-progress"
      style={{ width: `${width}%` }}
    />
  )
}
