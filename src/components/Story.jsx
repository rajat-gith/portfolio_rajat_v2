import { useFadeIn } from '../hooks/useFadeIn'
import { CHAPTERS } from '../story/story'
import { Stage } from './Stage'
import { Note, Squiggle, LAST_SHEET } from './Sheet'

// ─── Chapter artifacts ────────────────────────────────────────────────────────

// MK-I: the fork in the road, drawn. Biology struck out, CS ticked.
function ForkDiagram() {
  return (
    <figure className="mt-8 grid gap-5 sm:grid-cols-[minmax(0,260px)_1fr] items-center">
      <svg viewBox="0 0 260 150" className="w-full text-ink" role="img" aria-label="A road forks: biology is struck out, computer science is ticked">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
          <path d="M118 148 L122 96 L60 30" strokeOpacity="0.75" />
          <path d="M142 148 L138 96 L200 30" strokeOpacity="0.75" />
          <path d="M122 96 Q130 84 138 96" strokeOpacity="0.75" />
          <path d="M130 146 L130 128 M130 120 L130 108" strokeDasharray="5 5" strokeOpacity="0.4" />
          <path d="M84 62 L70 48 M98 50 L84 36" strokeDasharray="4 4" strokeOpacity="0.35" />
          <path d="M162 50 L176 36 M176 62 L190 48" strokeDasharray="4 4" strokeOpacity="0.35" />
        </g>
        <text x="20" y="20" className="font-mono" fontSize="10.5" letterSpacing="1.5" fill="currentColor" opacity="0.6">BIOLOGY</text>
        <path d="M14 14 C 40 20, 60 8, 86 15" stroke="rgb(var(--accent))" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <text x="158" y="20" className="font-mono" fontSize="10.5" letterSpacing="1.5" fill="currentColor">COMP. SCI.</text>
        <path d="M232 8 l5 7 l10 -14" stroke="rgb(var(--accent))" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="130" y="146" textAnchor="middle" className="font-mono" fontSize="8" fill="currentColor" opacity="0.5" transform="translate(-30 0)">CLASS 11</text>
      </svg>

      <pre className="plate px-4 py-3 font-mono text-[12.5px] leading-[1.7] overflow-x-auto text-ink">
        <span className="sheet-label !text-[9px] block mb-1">python 3 · class 12</span>
        <code>
          <span className="text-zinc-400">&gt;&gt;&gt; </span>import pandas as pd{'\n'}
          <span className="text-zinc-400">&gt;&gt;&gt; </span>import matplotlib.pyplot as plt{'\n'}
          <span className="text-zinc-400">&gt;&gt;&gt; </span>plt.plot(curiosity){'\n'}
          <span className="text-accent"># still going up</span>
        </code>
      </pre>
    </figure>
  )
}

// MK-II: exploded view's bill of materials, with numbered balloons.
function PartsList({ parts }) {
  return (
    <div className="mt-8 overflow-x-auto">
      <table className="w-full min-w-[520px] border border-ink/40 text-left text-[13px]">
        <caption className="caption-bottom pt-2 text-left sheet-label !text-[10px]">Bill of materials · B.Tech, 2020–2024</caption>
        <thead>
          <tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 border-b border-ink/40">
            <th className="w-12 px-3 py-2 font-medium">Item</th>
            <th className="px-3 py-2 font-medium border-l border-ink/20">Part</th>
            <th className="px-3 py-2 font-medium border-l border-ink/20">Used for</th>
            <th className="px-3 py-2 font-medium border-l border-ink/20">Note</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p, i) => (
            <tr key={p.part} className="border-t border-ink/15 bg-light-surface/60 dark:bg-dark-surface/60">
              <td className="px-3 py-2.5">
                <span className="grid place-items-center w-6 h-6 rounded-full border border-ink/60 font-mono text-[10px] text-ink">{String(i + 1).padStart(2, '0')}</span>
              </td>
              <td className="px-3 py-2.5 border-l border-ink/15 font-medium text-ink">{p.part}</td>
              <td className="px-3 py-2.5 border-l border-ink/15 text-zinc-600 dark:text-zinc-400">{p.use}</td>
              <td className="px-3 py-2.5 border-l border-ink/15 hand !text-[0.98rem] leading-tight">{p.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const STAMP_TONES = ['text-accent', 'text-gold', 'text-ink']
const STAMP_TILT = ['-rotate-3', 'rotate-2', '-rotate-1']

function StampIcon({ kind }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
  if (kind === 'badge')
    return (
      <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
        <circle cx="16" cy="16" r="13" {...common} />
        <path d="M16 6 l2.6 6.4 6.8.4-5.3 4.3 1.8 6.6L16 20l-5.9 3.7 1.8-6.6-5.3-4.3 6.8-.4z" {...common} />
      </svg>
    )
  if (kind === 'ticket')
    return (
      <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
        <path d="M4 9h24v4a3 3 0 000 6v4H4v-4a3 3 0 000-6z" {...common} />
        <path d="M20 9v14" {...common} strokeDasharray="2 2.5" />
      </svg>
    )
  return (
    <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
      <circle cx="16" cy="16" r="13" {...common} />
      <path d="M16 10.5l4.8 3.5-1.8 5.7h-6l-1.8-5.7z" {...common} />
      <path d="M16 10.5V4.5M20.8 14l5.5-2M19 19.7l3.5 4.8M13 19.7l-3.5 4.8M11.2 14l-5.5-2" {...common} />
    </svg>
  )
}

// MK-III: rubber stamps, slightly crooked, like they were actually pressed.
function Stamps({ stamps }) {
  return (
    <ul className="mt-9 flex flex-wrap gap-5">
      {stamps.map((s, i) => (
        <li
          key={s.title}
          className={`${STAMP_TONES[i % 3]} ${STAMP_TILT[i % 3]} flex items-center gap-3 border-2 border-current px-4 py-3 outline outline-1 outline-current outline-offset-[3px]`}
          style={{ borderRadius: 3 }}
        >
          <StampIcon kind={s.kind} />
          <span>
            <span className="block font-mono text-[13px] font-semibold uppercase tracking-[0.12em]">{s.title}</span>
            <span className="block text-[12px] opacity-80">{s.sub}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

const ARTIFACT = {
  mk1: () => <ForkDiagram />,
  mk2: (c) => <PartsList parts={c.parts} />,
  mk3: (c) => <Stamps stamps={c.stamps} />,
}

// ─── Chapter ──────────────────────────────────────────────────────────────────

function Chapter({ chapter, index }) {
  const ref = useFadeIn(0)
  const flip = index % 2 === 1
  const sheet = String(index + 1).padStart(2, '0')

  return (
    <article id={chapter.id} className="relative py-20 lg:py-24">
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-6 items-center`}>
        <div ref={ref} className={`fade-up lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
          <div className="flex items-end gap-5 mb-5">
            <span className="font-display italic text-[5.5rem] md:text-[7rem] leading-[0.8] text-outline select-none" aria-hidden="true">
              {chapter.mark}
            </span>
            <span className="pb-2">
              <span className="block sheet-label !text-accent">{chapter.years}</span>
              <span className="block sheet-label">{chapter.place}</span>
            </span>
            <span className="ml-auto pb-2 sheet-label hidden md:block">
              Sheet {sheet} / {LAST_SHEET}
            </span>
          </div>
          <h3 className="font-display text-4xl md:text-5xl tracking-tight text-ink">
            <span className="sr-only">{chapter.mark}: </span>
            {chapter.title}
          </h3>
          <div className="mt-5 space-y-4 max-w-xl text-[15.5px] leading-relaxed text-zinc-700 dark:text-zinc-300">
            {chapter.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {ARTIFACT[chapter.id]?.(chapter)}
        </div>

        <div className={`lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
          <div className="relative mx-auto max-w-[400px]">
            <Stage name={chapter.id} className="h-[330px] sm:h-[380px] lg:h-[420px]" />
            <div className={`absolute top-2 ${flip ? 'right-0 text-right' : 'left-0'} max-w-[11rem]`}>
              <Note>{chapter.note}</Note>
              <Squiggle className={`w-12 mt-1 ${flip ? 'ml-auto' : ''}`} flip={flip} />
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Story() {
  return (
    <section id="story" className="px-6 max-w-6xl mx-auto" aria-label="The build log">
      <div className="pt-16">
        <p className="dim-line">the build log · MK-I → MK-III</p>
      </div>
      {CHAPTERS.map((c, i) => (
        <Chapter key={c.id} chapter={c} index={i} />
      ))}
    </section>
  )
}
