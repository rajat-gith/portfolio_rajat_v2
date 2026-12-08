import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import { getExperience } from '../services/api'
import { Skeleton } from './Skeleton'
import { RichText } from './RichText'
import { SectionStatus } from './SectionStatus'
import { formatMonthYear as formatDate } from '../utils/date'

function ExperienceCard({ exp, index }) {
  const ref = useFadeIn(index * 100)
  const isLeft = index % 2 === 0

  return (
    <div ref={ref} className={`fade-up relative flex ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'} flex-col gap-6 mb-12`}>
      {/* Timeline dot */}
      <div className="hidden md:flex absolute left-1/2 top-8 -translate-x-1/2 z-10 w-4 h-4 rounded-full bg-accent border-4 border-light-bg dark:border-dark-bg shadow" />

      {/* Spacer */}
      <div className="hidden md:block w-1/2" />

      {/* Card */}
      <div className="md:w-1/2 bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-6 shadow-sm card-hover">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-zinc-800 dark:text-zinc-100 text-base">{exp.title}</h3>
            <p className="text-accent text-sm font-medium">{exp.company}</p>
          </div>
          <span className={`chip text-xs whitespace-nowrap ${exp.ongoing ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-zinc-100 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400'}`}>
            {exp.ongoing ? 'Current' : exp.employment_type}
          </span>
        </div>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
          {formatDate(exp.start_date)} — {exp.ongoing ? 'Present' : formatDate(exp.end_date)}
          {exp.location ? ` · ${exp.location}` : ''}
        </p>

        <RichText
          text={exp.description}
          className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4"
        />

        <div className="flex flex-wrap gap-2">
          {exp.technologiesUsed.map(tech => (
            <span key={tech} className="chip bg-accent/10 text-accent text-xs py-0.5 px-2.5">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Experience() {
  const { data: experience, loading, error } = useFetch(getExperience)
  const titleRef = useFadeIn(0)

  return (
    <section id="experience" className="py-24 px-6 max-w-6xl mx-auto">
      <div ref={titleRef} className="fade-up mb-16">
        <p className="section-label">/experience</p>
        <h2 className="font-display text-4xl md:text-5xl text-zinc-800 dark:text-zinc-100 tracking-tight">
          Where I've worked
        </h2>
      </div>

      {loading ? (
        <div className="space-y-8">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      ) : !experience?.length ? (
        <SectionStatus error={error} empty="No experience added yet." />
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-accent/20 to-transparent -translate-x-1/2" />
          {experience?.map((exp, i) => (
            <ExperienceCard key={exp._id} exp={exp} index={i} />
          ))}
        </div>
      )}
    </section>
  )
}
