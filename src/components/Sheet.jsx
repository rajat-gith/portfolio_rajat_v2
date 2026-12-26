import { useFadeIn } from '../hooks/useFadeIn'

export const LAST_SHEET = '11'

// Section header drawn like a drawing callout: a split bubble (sheet number
// over mark), a leader line, the sheet count, then the title.
export function SheetHeader({ no, mark = '—', kicker, title, intro, className = 'mb-14' }) {
  const ref = useFadeIn(0)
  return (
    <header ref={ref} className={`fade-up ${className}`}>
      <div className="flex items-center gap-3 mb-5">
        <span className="relative grid w-12 h-12 shrink-0 place-items-center rounded-full border-[1.5px] border-ink/70 text-ink">
          <span className="absolute inset-x-0 top-1/2 h-px bg-ink/50" />
          <span className="absolute top-[7px] font-mono text-[12px] font-semibold leading-none">{no}</span>
          <span className="absolute bottom-[7px] font-mono text-[9px] leading-none text-accent">{mark}</span>
        </span>
        <span className="h-px w-6 bg-ink/40" />
        <span className="sheet-label !text-accent">{kicker}</span>
        <span className="flex-1 h-px bg-ink/15" />
        <span className="sheet-label hidden sm:inline">
          Sheet {no} / {LAST_SHEET}
        </span>
      </div>
      <h2 className="font-display text-[2.6rem] md:text-6xl leading-[0.95] tracking-tight text-ink">{title}</h2>
      {intro && <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">{intro}</p>}
    </header>
  )
}

// Handwritten margin note in red ink.
export function Note({ children, className = '' }) {
  return <p className={`hand text-[1.05rem] leading-snug ${className}`}>{children}</p>
}

// Hand-drawn arrow for notes; `flip` points it the other way.
export function Squiggle({ className = '', flip = false }) {
  return (
    <svg viewBox="0 0 60 30" className={`text-accent ${className}`} style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      <path d="M2 6 C 18 2, 34 6, 44 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M36 19 L45 21 L45 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Engineering-drawing title block.
export function TitleBlock({ rows, className = '' }) {
  return (
    <dl className={`grid grid-cols-2 sm:grid-cols-4 border border-ink/40 text-ink font-mono text-[10px] uppercase tracking-[0.12em] ${className}`}>
      {rows.map(([k, v], i) => (
        <div key={k} className={`px-3 py-2 border-ink/25 ${i % 4 ? 'sm:border-l' : ''} ${i % 2 ? 'border-l' : ''} ${i >= 2 ? 'border-t sm:border-t-0' : ''}`}>
          <dt className="text-zinc-500 dark:text-zinc-400 text-[9px]">{k}</dt>
          <dd className="mt-0.5 font-medium normal-case tracking-normal text-[11px]">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
