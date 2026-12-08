import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import { getEducation, getCertifications } from '../services/api'
import { Skeleton } from './Skeleton'
import { RichText } from './RichText'
import { SectionStatus } from './SectionStatus'
import { formatMonthYear as formatDate } from '../utils/date'

function EduCard({ ed, index }) {
  const ref = useFadeIn(index * 100)
  return (
    <div ref={ref} className="fade-up bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-6 card-hover mb-4">
      <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
        <div>
          <h4 className="font-semibold text-zinc-800 dark:text-zinc-100">
            {[ed.degree, ed.course_name].filter(Boolean).join(' — ')}
          </h4>
          <p className="text-accent text-sm font-medium">{ed.institute}</p>
        </div>
        {ed.grade_value && (
          <span className="chip bg-accent/10 text-accent text-xs py-0.5 px-2.5">
            {ed.grade_type} {ed.grade_value}
          </span>
        )}
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
        {formatDate(ed.start_date)} — {ed.is_ongoing ? 'Present' : formatDate(ed.end_date)}
      </p>
      {ed.description && (
        <RichText text={ed.description} className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4" />
      )}
      {ed.courseworks?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {ed.courseworks.map(c => (
            <span key={c} className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-lg px-2.5 py-1">{c}</span>
          ))}
        </div>
      )}
    </div>
  )
}

function CertCard({ cert, index }) {
  const ref = useFadeIn(index * 80)
  return (
    <div ref={ref} className="fade-up bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl p-4 card-hover flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent text-lg flex-shrink-0">🏅</div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-zinc-800 dark:text-zinc-100 truncate">{cert.name}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {[cert.issuer, formatDate(cert.date)].filter(Boolean).join(' · ')}
        </p>
      </div>
      {cert.credential_url && (
        <a href={cert.credential_url} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline flex-shrink-0">Verify ↗</a>
      )}
    </div>
  )
}

export default function Education() {
  const { data: education, loading: eLoading, error: eError } = useFetch(getEducation)
  const { data: certs, loading: cLoading, error: cError } = useFetch(getCertifications)
  const titleRef = useFadeIn(0)

  return (
    <section id="education" className="py-24 px-6 max-w-6xl mx-auto">
      <div ref={titleRef} className="fade-up mb-16">
        <p className="section-label">/education</p>
        <h2 className="font-display text-4xl md:text-5xl text-zinc-800 dark:text-zinc-100 tracking-tight">Academic background</h2>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-6">Degrees</h3>
          {eLoading ? (
            <Skeleton className="h-48" />
          ) : education?.length ? (
            education.map((ed, i) => <EduCard key={ed._id} ed={ed} index={i} />)
          ) : (
            <SectionStatus error={eError} empty="No education added yet." />
          )}
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-6">Certifications</h3>
          {cLoading ? (
            <div className="space-y-3">{[1,2].map(i => <Skeleton key={i} className="h-20" />)}</div>
          ) : certs?.length ? (
            <div className="space-y-3">{certs.map((cert, i) => <CertCard key={cert._id} cert={cert} index={i} />)}</div>
          ) : (
            <SectionStatus error={cError} empty="No certifications added yet." />
          )}
        </div>
      </div>
    </section>
  )
}
