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
import { formatMonthYear as formatDate } from '../utils/date'

const card =
  'bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl card-hover'

function GroupTitle({ children }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-6">{children}</h3>
  )
}

function AwardCard({ award, index }) {
  const ref = useFadeIn(index * 80)
  return (
    <div ref={ref} className={`fade-up ${card} rounded-xl p-4 flex items-start gap-4`}>
      <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent text-lg flex-shrink-0">🏆</div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-zinc-800 dark:text-zinc-100">{award.title}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {[award.issuer, formatDate(award.date)].filter(Boolean).join(' · ')}
        </p>
        {award.description && (
          <RichText text={award.description} className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-2" />
        )}
      </div>
      {award.link && (
        <a href={award.link} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline flex-shrink-0">View ↗</a>
      )}
    </div>
  )
}

// Shared card for volunteering and extracurricular entries.
function ActivityCard({ item, index }) {
  const ref = useFadeIn(index * 80)
  const range = item.start_date
    ? `${formatDate(item.start_date)} — ${item.is_ongoing ? 'Present' : formatDate(item.end_date)}`
    : ''
  return (
    <div ref={ref} className={`fade-up ${card} p-5`}>
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <p className="font-semibold text-sm text-zinc-800 dark:text-zinc-100">{item.heading}</p>
          {item.organization && <p className="text-accent text-sm font-medium">{item.organization}</p>}
        </div>
        <span className="chip text-xs whitespace-nowrap bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 py-0.5 px-2.5">
          {item.kind}
        </span>
      </div>
      {(range || item.location) && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">
          {[range, item.location].filter(Boolean).join(' · ')}
        </p>
      )}
      {item.description && (
        <RichText text={item.description} className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed" />
      )}
      {item.website && (
        <a href={item.website} target="_blank" rel="noreferrer" className="inline-block mt-2 text-xs text-accent hover:underline">
          Website ↗
        </a>
      )}
    </div>
  )
}

export default function Extras() {
  const awards = useFetch(getAwards)
  const volunteering = useFetch(getVolunteering)
  const extracurricular = useFetch(getExtracurriculars)
  const languages = useFetch(getLanguages)
  const interests = useFetch(getInterests)
  const titleRef = useFadeIn(0)

  const all = [awards, volunteering, extracurricular, languages, interests]
  const loading = all.some(r => r.loading)
  const hasData = all.some(r => r.data?.length)
  const firstError = all.find(r => r.error)?.error

  // Nothing in the CMS for any extras → don't render an empty section.
  if (!loading && !hasData && !firstError) return null

  const activities = [
    ...(volunteering.data || []).map(v => ({
      ...v, heading: v.role, kind: v.cause || 'Volunteering',
    })),
    ...(extracurricular.data || []).map(e => ({
      ...e, heading: [e.position, e.title].filter(Boolean).join(' — '), kind: 'Activity',
    })),
  ].sort((a, b) => new Date(b.start_date || 0) - new Date(a.start_date || 0))

  return (
    <>
      <div className="max-w-6xl mx-auto px-6">
        <div className="h-px bg-gradient-to-r from-transparent via-light-border dark:via-dark-border to-transparent" />
      </div>

      <section id="extras" className="py-24 px-6 max-w-6xl mx-auto">
        <div ref={titleRef} className="fade-up mb-16">
          <p className="section-label">/beyond</p>
          <h2 className="font-display text-4xl md:text-5xl text-zinc-800 dark:text-zinc-100 tracking-tight">
            Beyond the code
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        ) : !hasData ? (
          <SectionStatus error={firstError} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-12">
            {activities.length > 0 && (
              <div>
                <GroupTitle>Volunteering & Activities</GroupTitle>
                <div className="space-y-4">
                  {activities.map((a, i) => <ActivityCard key={`${a.kind}-${a._id}`} item={a} index={i} />)}
                </div>
              </div>
            )}

            <div className="space-y-12">
              {awards.data?.length > 0 && (
                <div>
                  <GroupTitle>Awards & Honors</GroupTitle>
                  <div className="space-y-3">
                    {awards.data.map((a, i) => <AwardCard key={a._id} award={a} index={i} />)}
                  </div>
                </div>
              )}

              {languages.data?.length > 0 && (
                <div>
                  <GroupTitle>Languages</GroupTitle>
                  <div className="flex flex-wrap gap-2">
                    {languages.data.map(l => (
                      <div key={l._id} className="chip gap-2 text-sm py-1.5 px-3 rounded-xl font-medium bg-accent/10 text-accent border border-accent/20">
                        {l.name}
                        {l.proficiency && <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">{l.proficiency}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {interests.data?.length > 0 && (
                <div>
                  <GroupTitle>Interests</GroupTitle>
                  <div className="flex flex-wrap gap-2">
                    {interests.data.map(it => (
                      <div
                        key={it._id}
                        title={it.description || undefined}
                        className="chip gap-1.5 text-sm py-1.5 px-3 rounded-xl font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                      >
                        {/* only emoji-like icons; ignore icon class names */}
                        {it.icon && [...it.icon].length <= 2 && <span>{it.icon}</span>}
                        {it.title}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  )
}
