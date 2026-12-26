import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import { getUserDetails, getSocialProfiles, getExperience, isApiConfigured } from '../services/api'
import { openAskAI } from './AskAI'
import { Skeleton } from './Skeleton'
import { Stage } from './Stage'
import { TitleBlock } from './Sheet'
import { ME, SPECS, HERO_NOTES } from '../story/story'
import { formatMonthYear } from '../utils/date'

const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

function Rivet({ className }) {
  return <span aria-hidden="true" className={`absolute w-1.5 h-1.5 rounded-full border border-ink/50 bg-light-bg2 dark:bg-dark-bg2 ${className}`} />
}

// Four readouts on a riveted nameplate.
function SpecPlate() {
  return (
    <div className="relative mt-9 border border-ink/45 bg-light-surface/70 dark:bg-dark-surface/70 backdrop-blur-[1px]" style={{ borderRadius: 3 }}>
      <Rivet className="top-1.5 left-1.5" />
      <Rivet className="top-1.5 right-1.5" />
      <Rivet className="bottom-1.5 left-1.5" />
      <Rivet className="bottom-1.5 right-1.5" />
      <span className="absolute -top-2.5 left-5 px-2 bg-light-bg dark:bg-dark-bg sheet-label !text-[10px]">Spec plate · tested in production</span>
      <dl className="grid grid-cols-2 md:grid-cols-4">
        {SPECS.map((s, i) => (
          <div
            key={s.label}
            className={`px-5 py-5 ${i % 2 ? 'border-l' : ''} ${i >= 2 ? 'border-t md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''} border-ink/20`}
          >
            <dt className="sr-only">{s.label}</dt>
            <dd>
              <span className="block font-display text-[2.4rem] leading-none text-ink">{s.value}</span>
              <span className="mt-2 block text-[12.5px] leading-snug text-zinc-600 dark:text-zinc-400">{s.label}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// Margin notes with leader lines to the figure (positions are % of the stage).
const NOTE_LAYOUT = {
  head: { box: 'top-[6%] right-[-4%] text-right', from: [80, 11], to: [57, 24] },
  wrist: { box: 'top-[50%] left-[-12%] w-36', from: [6, 57], to: [36, 63] },
  feet: { box: 'bottom-[-2%] right-[-6%] text-right', from: [86, 98], to: [64, 92] },
}

function HeroNotes() {
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none text-accent hidden lg:block" aria-hidden="true">
        {HERO_NOTES.map(({ at }) => {
          const { from, to } = NOTE_LAYOUT[at]
          return (
            <g key={at}>
              <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
            </g>
          )
        })}
      </svg>
      {HERO_NOTES.map(({ text, at }) => {
        const { box, to } = NOTE_LAYOUT[at]
        return (
          <div key={at} className="hidden lg:block">
            <span
              className="absolute w-2 h-2 -ml-1 -mt-1 rounded-full border border-accent bg-light-bg dark:bg-dark-bg"
              style={{ left: `${to[0]}%`, top: `${to[1]}%` }}
            />
            <p className={`absolute hand text-[1.02rem] leading-tight ${box}`}>{text}</p>
          </div>
        )
      })}
    </>
  )
}

// Fig. 2: the actual human, taped to the drawing next to his scale model.
function Photo({ src, alt }) {
  return (
    <figure className="absolute -left-6 top-0 lg:-left-24 lg:top-6 z-10 w-28 rotate-[-5deg] hidden sm:block">
      <span aria-hidden="true" className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-4 bg-gold/30 rotate-[3deg]" />
      <div className="bg-light-surface dark:bg-dark-surface p-1.5 pb-6 shadow-[0_1px_0_rgba(0,0,0,0.08),0_8px_18px_-10px_rgba(0,0,0,0.35)]">
        <img src={src} alt={alt} width="112" height="112" loading="eager" decoding="async" className="w-full aspect-square object-cover grayscale-[15%]" />
      </div>
      <figcaption className="absolute bottom-1 left-0 right-0 text-center font-mono text-[8.5px] uppercase tracking-[0.12em] text-zinc-500">
        fig. 2 · the original
      </figcaption>
    </figure>
  )
}

export default function Hero() {
  const { data: user } = useFetch(getUserDetails)
  const { data: social } = useFetch(getSocialProfiles)
  const { data: experience, loading: xLoading } = useFetch(getExperience)
  const ref = useFadeIn(60)

  const currentJob = experience?.find((e) => e.ongoing) ?? experience?.[0]
  const words = ME.name.split(' ')
  const lastName = words.pop()
  const city = user?.location?.city || user?.location?.state

  const links = [
    ['GitHub', social?.github_url],
    ['LinkedIn', social?.linkedin_url],
    ['X', social?.twitter_url],
    [social?.other_label || 'Other', social?.other_url],
  ].filter(([, href]) => href)

  return (
    <section id="about" className="relative px-6 pt-28 pb-14 max-w-6xl mx-auto min-h-[100svh] flex flex-col">
      <div ref={ref} className="fade-up grid flex-1 grid-cols-1 lg:grid-cols-[1fr_440px] gap-x-14 gap-y-10 items-center">
        {/* Left: who, what, proof */}
        <div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-6">
            <span className="sheet-label">DWG 00 · General arrangement</span>
            <span className="hand text-lg" lang="hi">स्वैग से स्वागत</span>
          </div>

          <h1 className="font-display text-ink leading-[0.86] tracking-[-0.02em] text-[3.6rem] sm:text-7xl md:text-[6.2rem]">
            {words.join(' ')}
            <br />
            <span className="italic text-accent">{lastName}</span>
            <span className="ml-3 align-top font-mono text-xs tracking-[0.2em] not-italic text-zinc-500 relative top-3">{ME.build}</span>
          </h1>

          <div className="mt-6 min-h-[1.75rem] flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
            {xLoading && !currentJob ? (
              <Skeleton className="h-5 w-64" />
            ) : currentJob ? (
              <>
                <span className="inline-flex items-center gap-2 font-medium text-ink">
                  <span className="relative flex w-2.5 h-2.5" aria-hidden="true">
                    <span className="absolute inset-0 rounded-full bg-reactor/40 animate-ping" style={{ animationDuration: '2.4s' }} />
                    <span className="relative w-2.5 h-2.5 rounded-full bg-reactor border border-ink/30" />
                  </span>
                  {currentJob.title} at {currentJob.company}
                </span>
                {currentJob.ongoing && currentJob.start_date && (
                  <span className="font-mono text-xs text-zinc-500">since {formatMonthYear(currentJob.start_date)}</span>
                )}
              </>
            ) : null}
            {city && <span className="font-mono text-xs text-zinc-500">· from {city}</span>}
          </div>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">{ME.tagline}</p>

          <SpecPlate />

          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#story" className="btn-red">
              Watch the build <span aria-hidden="true">↓</span>
            </a>
            <a href="#experience" className="btn-line">
              Skip to the work <span aria-hidden="true">→</span>
            </a>
            {isApiConfigured && (
              <button type="button" onClick={() => openAskAI()} className="btn-line">
                <span className="w-2 h-2 rounded-full bg-reactor ring-2 ring-reactor/25" aria-hidden="true" />
                Ask VEDA about me
              </button>
            )}
          </div>

          {links.length > 0 && (
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.14em]">
              {links.map(([label, href]) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer" className="link-underline text-zinc-500 hover:text-accent transition-colors">
                    {label} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: the builder on his turntable */}
        <div className="relative mx-auto w-full max-w-[440px]">
          {user?.profilePhoto && <Photo src={user.profilePhoto} alt={ME.name} />}
          <Stage name="hero" className="h-[400px] sm:h-[480px] lg:h-[540px]">
            <HeroNotes />
          </Stage>
          <p className="mt-2 text-center sheet-label !text-[10px]">fig. 1 · the builder, scale model · tap him</p>
        </div>
      </div>

      <div className="mt-12 grid gap-4 lg:grid-cols-[1fr_auto] items-end">
        <a href="#story" className="dim-line max-w-md hover:text-accent transition-colors">
          scroll to assemble
        </a>
        <TitleBlock
          className="lg:w-[560px]"
          rows={[
            ['Drawn by', ME.name],
            ['Checked by', 'You, hopefully'],
            ['Build', `${ME.build} · current`],
            ['Date', today],
          ]}
        />
      </div>
    </section>
  )
}
