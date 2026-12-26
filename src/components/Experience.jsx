import { useEffect, useState } from 'react'
import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import { getExperience } from '../services/api'
import { Skeleton } from './Skeleton'
import { RichText } from './RichText'
import { SectionStatus } from './SectionStatus'
import { SheetHeader, Note } from './Sheet'
import { Stage } from './Stage'
import { formatMonthYear as formatDate } from '../utils/date'
import { PLATES, PLATE_NOTES, FINAL_COMMIT } from '../story/story'

// Roles oldest-first; role j (0-based) of n has unlocked this many plates.
// Five roles get one plate each; other counts share them out, and the last
// role always seals the suit.
const platesAt = (j, n) => Math.round(((j + 1) * PLATES.length) / n)

// A short, stable "commit hash" from the CMS id.
const hashOf = (id) => String(id).replace(/[^a-f0-9]/gi, '').slice(0, 7).toLowerCase() || '0000000'

// Same rule the 3D scene uses: a card counts once its top passes 62% down.
function useUnlocked() {
  const [n, setN] = useState(0)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      let best = 0
      for (const el of document.querySelectorAll('[data-plate]')) {
        const r = el.getBoundingClientRect()
        if (r.height > 0 && r.top < window.innerHeight * 0.62) best = Math.max(best, Number(el.dataset.plate) || 0)
      }
      setN(best)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  return n
}

function LogEntry({ exp, index, total, plates, newPlates }) {
  const ref = useFadeIn(0)
  const isHead = exp.ongoing || index === total - 1
  const mark = isHead ? 'MK-V' : `MK-IV.${index + 1}`

  return (
    <article ref={ref} data-plate={plates} className="fade-up relative pl-10 sm:pl-14 pb-14 last:pb-6">
      {/* commit dot on the rail */}
      <span
        aria-hidden="true"
        className={`absolute left-[3px] sm:left-[11px] top-1.5 w-[15px] h-[15px] rounded-full border-2 ${
          isHead ? 'border-accent bg-accent shadow-[0_0_0_4px_rgb(var(--accent)/0.15)]' : 'border-ink/70 bg-light-bg dark:bg-dark-bg'
        }`}
      />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-wide">
        <span className="text-gold font-semibold">{hashOf(exp._id)}</span>
        {isHead && exp.ongoing && <span className="px-1.5 py-px border border-accent text-accent">HEAD → main</span>}
        <span className="text-zinc-500 uppercase tracking-[0.14em]">{mark}</span>
        <span className="text-accent uppercase tracking-[0.12em]">
          {newPlates.length ? `+ ${newPlates.join(' + ')}` : 'tune-up'}
        </span>
        {newPlates.length === 1 && PLATE_NOTES[newPlates[0]] && <span className="hand !text-[0.95rem] normal-case">({PLATE_NOTES[newPlates[0]]})</span>}
      </div>

      <div className="drafted plate mt-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div>
            <h3 className="font-display text-[1.75rem] leading-tight text-ink">{exp.title}</h3>
            <p className="mt-0.5 text-[15px] font-medium text-accent">{exp.company}</p>
          </div>
          <p className="font-mono text-xs text-zinc-500 sm:text-right leading-relaxed">
            {formatDate(exp.start_date)} – {exp.ongoing ? 'present' : formatDate(exp.end_date)}
            <br className="hidden sm:block" />
            <span className="sm:hidden"> · </span>
            {[exp.location, exp.employment_type].filter(Boolean).join(' · ')}
          </p>
        </div>

        {exp.description ? (
          <RichText text={exp.description} highlight className="mt-4 text-[14.5px] leading-relaxed text-zinc-700 dark:text-zinc-300" />
        ) : (
          <Note className="mt-4">fresh build, first weeks on the job. log entry in progress.</Note>
        )}

        {exp.technologiesUsed.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5">
            {exp.technologiesUsed.map((tech) => (
              <li key={tech} className="chip border border-ink/20 text-zinc-600 dark:text-zinc-300">
                {tech}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

// Beside the log on wide screens: the stage (sticky) and the armor checklist.
function ArmorPanel({ unlocked }) {
  return (
    <div className="sticky top-[12vh]">
      <Stage name="work" className="h-[min(440px,56vh)]" />
      <div className="mt-3 border border-ink/35 bg-light-surface/80 dark:bg-dark-surface/80" style={{ borderRadius: 3 }}>
        <p className="px-4 py-2 border-b border-ink/20 sheet-label flex justify-between">
          <span>Armor</span>
          <span className="text-accent">
            {unlocked}/{PLATES.length}
          </span>
        </p>
        <ul className="px-4 py-2.5 space-y-1 font-mono text-[12px]">
          {PLATES.map((p, i) => {
            const on = i < unlocked
            return (
              <li key={p} className={`flex items-center gap-2.5 transition-colors ${on ? 'text-ink' : 'text-zinc-400 dark:text-zinc-600'}`}>
                <span
                  aria-hidden="true"
                  className={`grid place-items-center w-3.5 h-3.5 border text-[9px] leading-none ${on ? 'border-accent bg-accent text-white dark:text-dark-bg' : 'border-current'}`}
                >
                  {on ? '✓' : ''}
                </span>
                {p}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export default function Experience() {
  const { data: experience, loading, error } = useFetch(getExperience)
  const unlocked = useUnlocked()

  const roles = (experience || [])
    .slice()
    .sort((a, b) => new Date(a.start_date || 0) - new Date(b.start_date || 0))
  const current = roles.find((r) => r.ongoing)

  return (
    <section id="experience" data-dock className="py-24 px-6 max-w-6xl mx-auto">
      <SheetHeader
        no="04"
        mark="IV"
        kicker="Suit-up sequence"
        title={
          <>
            Then came <span className="italic text-accent">production.</span>
          </>
        }
        intro={
          <>
            Every role bolted on another plate, and every plate had to hold under real traffic. Oldest first, newest at
            HEAD.{current ? ` Current build: ${current.title} at ${current.company}.` : ''}
          </>
        }
      />

      {loading ? (
        <div className="space-y-8 max-w-3xl">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : !roles.length ? (
        <SectionStatus error={error} empty="No experience added yet." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_380px] gap-12">
          <div className="relative">
            {/* the rail */}
            <span aria-hidden="true" className="absolute left-[10px] sm:left-[18px] top-2 bottom-24 w-px bg-ink/30" />
            {roles.map((exp, i) => {
              const before = i ? platesAt(i - 1, roles.length) : 0
              const after = platesAt(i, roles.length)
              return (
                <LogEntry
                  key={exp._id}
                  exp={exp}
                  index={i}
                  total={roles.length}
                  plates={after}
                  newPlates={PLATES.slice(before, after)}
                />
              )
            })}

            {/* the last line of the log */}
            <div className="relative pl-10 sm:pl-14 pt-2">
              <span aria-hidden="true" className="absolute left-[6px] sm:left-[14px] top-3 w-[9px] h-[9px] rotate-45 border border-ink/60" />
              <p className="font-mono text-[11px] text-zinc-500">$ git log -1 --format=%s</p>
              <p className="hand mt-1 text-xl leading-snug" lang="hi-Latn">
                “{FINAL_COMMIT.line}”
              </p>
              <p className="mt-1 text-sm text-zinc-500">{FINAL_COMMIT.translation}</p>
            </div>
          </div>

          <aside className="hidden lg:block" aria-label="Armor progress">
            <ArmorPanel unlocked={unlocked} />
          </aside>
        </div>
      )}
    </section>
  )
}
