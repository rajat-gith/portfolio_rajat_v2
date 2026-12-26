// Loading placeholder: a faint hatched block, like an area marked "to be drawn".
export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse border border-ink/10 ${className}`}
      style={{
        borderRadius: 3,
        backgroundImage:
          'repeating-linear-gradient(135deg, rgb(var(--ink) / 0.06) 0 1px, transparent 1px 9px)',
      }}
    />
  )
}
