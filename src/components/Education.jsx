import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import { getEducation, getCertifications } from '../services/api'
import { Skeleton } from './Skeleton'
import { RichText } from './RichText'
import { SectionStatus } from './SectionStatus'
import { SheetHeader } from './Sheet'
import { formatMonthYear as formatDate } from '../utils/date'

const gradeText = (ed) => {
  if (!ed.grade_value) return ''
  const t = String(ed.grade_type || '').toLowerCase()
  if (t === 'percentage') return `${ed.grade_value}%`
  if (t === 'cgpa') return `CGPA ${ed.grade_value}`
  return [ed.grade_type, ed.grade_value].filter(Boolean).join(' ')
}

function EduRow({ ed, index }) {
  const ref = useFadeIn(index * 60)
  const grade = gradeText(ed)
  return (
    <li ref={ref} className="fade-up drafted plate p-6 grid sm:grid-cols-[1fr_auto] gap-x-6 gap-y-3">
      <div>
        <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-zinc-500">
          {formatDate(ed.start_date)} – {ed.is_ongoing ? 'present' : formatDate(ed.end_date)}
        </p>
        <h3 className="mt-1 font-display text-[1.75rem] leading-tight text-ink">
          {ed.degree && ed.course_name && ed.degree !== ed.course_name ? `${ed.degree} (${ed.course_name})` : ed.degree || ed.course_name}
        </h3>
        <p className="text-[15px] font-medium text-accent">{ed.institute}</p>
        {ed.description && <RichText text={ed.description} className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400" />}
        {ed.courseworks?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {ed.courseworks.map((c) => (
              <li key={c} className="chip border border-ink/20 text-zinc-600 dark:text-zinc-300">{c}</li>
            ))}
          </ul>
        )}
      </div>
      {grade && (
        <div className="sm:text-right">
          <p className="sheet-label !text-[9.5px]">Grade</p>
          <p className="font-display text-4xl leading-none text-ink mt-1">{grade}</p>
        </div>
      )}
    </li>
  )
}

function CertRow({ cert, index }) {
  const ref = useFadeIn(index * 60)
  return (
    <li ref={ref} className="fade-up flex items-start gap-4 py-4 border-b border-dashed border-ink/20 last:border-0">
      <span aria-hidden="true" className="mt-1 grid place-items-center w-7 h-7 shrink-0 rounded-full border border-gold text-gold font-mono text-[10px]">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-medium text-ink">{cert.name}</p>
        <p className="text-xs text-zinc-500">
          {[cert.issuer, formatDate(cert.date), cert.is_expired ? 'expired' : ''].filter(Boolean).join(' · ')}
        </p>
      </div>
      {cert.credential_url && (
        <a href={cert.credential_url} target="_blank" rel="noreferrer" className="font-mono text-xs uppercase tracking-[0.12em] text-accent link-underline shrink-0">
          Verify ↗
        </a>
      )}
    </li>
  )
}

export default function Education() {
  const { data: education, loading: eLoading, error: eError } = useFetch(getEducation)
  const { data: certs, loading: cLoading, error: cError } = useFetch(getCertifications)

  // Most recent first
  const degrees = (education || []).slice().sort((a, b) => new Date(b.start_date || 0) - new Date(a.start_date || 0))

  return (
    <section id="education" className="py-24 px-6 max-w-6xl mx-auto">
      <SheetHeader no="07" mark="R" kicker="Service record" title="Where I trained" />
      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-10">
        <div>
          <p className="sheet-label mb-5">Degrees</p>
          {eLoading ? (
            <Skeleton className="h-48" />
          ) : degrees.length ? (
            <ul className="space-y-6">
              {degrees.map((ed, i) => <EduRow key={ed._id} ed={ed} index={i} />)}
            </ul>
          ) : (
            <SectionStatus error={eError} empty="No education added yet." />
          )}
        </div>
        <div>
          <p className="sheet-label mb-5">Certifications</p>
          {cLoading ? (
            <div className="space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : certs?.length ? (
            <ul className="plate px-5 py-1">{certs.map((cert, i) => <CertRow key={cert._id} cert={cert} index={i} />)}</ul>
          ) : (
            <SectionStatus error={cError} empty="No certifications added yet." />
          )}
        </div>
      </div>
    </section>
  )
}
