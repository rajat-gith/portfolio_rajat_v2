import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import {
  getAwards,
  getVolunteering,
  getExtracurriculars,
  getLanguages,
  getInterests,
} from '../services/api'
import { Skeleton } from './Skeleton'
import { RichText } from './RichText'
import { SectionStatus } from './SectionStatus'
import { SheetHeader } from './Sheet'
import { formatMonthYear as formatDate } from '../utils/date'

function GroupTitle({ children }) {
  return <p className="sheet-label mb-5">{children}</p>
}

// A commendation: seal on the left, citation on the right.
function AwardCard({ award, index }) {
  const ref = useFadeIn(index * 60)
  return (
    <li ref={ref} className="fade-up drafted plate p-5 flex gap-4">
      <span aria-hidden="true" className="relative grid place-items-center w-14 h-14 shrink-0 rounded-full border-2 border-gold text-gold">
        <span className="absolute inset-1 rounded-full border border-dashed border-gold/70" />
        <span className="font-mono text-[10px] font-semibold tracking-[0.1em] uppercase">{(award.category || 'Hon').slice(0, 4)}</span>
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-display text-[1.45rem] leading-tight text-ink">{award.title}</p>
        <p className="mt-0.5 text-xs text-zinc-500">
          {[award.issuer, formatDate(award.date)].filter(Boolean).join(' · ')}
        </p>
        {award.description && (
          <RichText text={award.description} highlight className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400" />
        )}
        {award.link && (
          <a href={award.link} target="_blank" rel="noreferrer" className="inline-block mt-2 font-mono text-xs uppercase tracking-[0.12em] text-accent link-underline">View ↗</a>
        )}
      </div>
    </li>
  )
}

// Shared card for volunteering and extracurricular entries.
function ActivityCard({ item, index }) {
  const ref = useFadeIn(index * 60)
  const range = item.start_date
    ? `${formatDate(item.start_date)} – ${item.is_ongoing ? 'present' : formatDate(item.end_date)}`
    : ''
  return (
    <li ref={ref} className="fade-up drafted plate p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-[1.45rem] leading-tight text-ink">{item.heading}</p>
          {item.organization && <p className="text-sm font-medium text-accent">{item.organization}</p>}
        </div>
        <span className="chip border border-ink/20 text-zinc-500 whitespace-nowrap">{item.kind}</span>
      </div>
      {(range || item.location) && (
        <p className="mt-1 font-mono text-[11px] text-zinc-500">{[range, item.location].filter(Boolean).join(' · ')}</p>
      )}
      {item.description && (
        <RichText text={item.description} highlight className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400" />
      )}
      {item.website && (
        <a href={item.website} target="_blank" rel="noreferrer" className="inline-block mt-2 font-mono text-xs uppercase tracking-[0.12em] text-accent link-underline">
          Website ↗
        </a>
      )}
    </li>
  )
}

export default function Extras() {
  const awards = useFetch(getAwards)
  const volunteering = useFetch(getVolunteering)
  const extracurricular = useFetch(getExtracurriculars)
  const languages = useFetch(getLanguages)
  const interests = useFetch(getInterests)

  const all = [awards, volunteering, extracurricular, languages, interests]
  const loading = all.some((r) => r.loading)
  const hasData = all.some((r) => r.data?.length)
  const firstError = all.find((r) => r.error)?.error

  // Nothing in the CMS for any extras → don't render an empty section.
  if (!loading && !hasData && !firstError) return null

  const merged = [
    ...(volunteering.data || []).map((v) => ({ ...v, who: v.role, heading: v.role, kind: v.cause || 'Volunteering' })),
    ...(extracurricular.data || []).map((e) => ({
      ...e,
      who: e.position,
      heading: e.position && e.title ? `${e.position}, ${e.title}` : e.position || e.title,
      kind: 'Activity',
    })),
  ]
  // The same role can be filed as both volunteering and an activity (same
  // organisation, same role): show it once, keeping the fuller description.
  const byKey = new Map()
  for (const a of merged) {
    const key = a.who && a.organization ? `${a.organization}|${a.who}`.toLowerCase() : `${a.kind}-${a._id}`
    const prev = byKey.get(key)
    if (!prev || (a.description || '').length > (prev.description || '').length) byKey.set(key, a)
  }
  const activities = [...byKey.values()].sort((a, b) => new Date(b.start_date || 0) - new Date(a.start_date || 0))

  return (
    <section id="extras" className="py-24 px-6 max-w-6xl mx-auto">
      <SheetHeader
        no="08"
        mark="C"
        kicker="Commendations"
        title="Beyond the code"
        intro="Communities I helped run, and a few results I'm proud of."
      />

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : !hasData ? (
        <SectionStatus error={firstError} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-12">
          <div className="space-y-12">
            {awards.data?.length > 0 && (
              <div>
                <GroupTitle>Honours</GroupTitle>
                <ul className="space-y-5">
                  {awards.data.map((a, i) => <AwardCard key={a._id} award={a} index={i} />)}
                </ul>
              </div>
            )}
            {(languages.data?.length > 0 || interests.data?.length > 0) && (
              <div className="grid sm:grid-cols-2 gap-8">
                {languages.data?.length > 0 && (
                  <div>
                    <GroupTitle>Languages</GroupTitle>
                    <ul className="space-y-2">
                      {languages.data.map((l) => (
                        <li key={l._id} className="flex items-baseline gap-2 text-[15px] text-ink">
                          {l.name}
                          <span className="flex-1 border-b border-dotted border-ink/25" />
                          <span className="font-mono text-[11px] text-zinc-500">{l.proficiency}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {interests.data?.length > 0 && (
                  <div>
                    <GroupTitle>Off-duty</GroupTitle>
                    <ul className="flex flex-wrap gap-1.5">
                      {interests.data.map((it) => (
                        <li key={it._id} title={it.description || undefined} className="chip border border-ink/20 text-zinc-600 dark:text-zinc-300">
                          {it.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {activities.length > 0 && (
            <div>
              <GroupTitle>Crews I led</GroupTitle>
              <ul className="space-y-5">
                {activities.map((a, i) => <ActivityCard key={`${a.kind}-${a._id}`} item={a} index={i} />)}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
