import { useState } from 'react'
import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import { getSocialProfiles } from '../services/api'
import { Skeleton } from './Skeleton'
import { SectionStatus } from './SectionStatus'

const SOCIALS = [
  { key: 'linkedin_url', label: 'LinkedIn', icon: 'in' },
  { key: 'github_url', label: 'GitHub', icon: '⌥' },
  { key: 'twitter_url', label: 'Twitter / X', icon: '𝕏' },
]

const card =
  'bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl card-hover'

// Clipboard API needs a secure context (https/localhost); fall back otherwise.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const el = document.createElement('textarea')
    el.value = text
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  }
}

function EmailPanel({ email }) {
  const ref = useFadeIn(100)
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    if (await copyText(email)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div ref={ref} className="fade-up relative overflow-hidden bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-8">
      <div className="absolute top-0 right-0 w-56 h-56 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent text-xl mb-6">✉</div>
      <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-2">Email me</p>
      <p className="font-display text-2xl md:text-3xl text-zinc-800 dark:text-zinc-100 tracking-tight break-all mb-2 select-all">
        {email}
      </p>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">
        The best way to reach me. I'll reply as soon as I can.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onCopy}
          className="px-5 py-2.5 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent-hover transition-colors btn-click shadow-md shadow-accent/20"
          aria-live="polite"
        >
          {copied ? 'Copied ✓' : 'Copy email'}
        </button>
        <a
          href={`mailto:${email}`}
          className="px-5 py-2.5 bg-light-bg2 dark:bg-dark-bg2 border border-light-border dark:border-dark-border text-zinc-700 dark:text-zinc-300 text-sm font-semibold rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors btn-click"
        >
          Open email app ↗
        </a>
      </div>
    </div>
  )
}

// Own component so its fade-in hook runs when it mounts (after data loads).
function ContactLinks({ social, links, heading }) {
  const ref = useFadeIn(200)
  return (
    <div ref={ref} className="fade-up">
      <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-4">{heading}</p>
      <div className="space-y-3">
        {links.map(s => (
          <a key={s.key} href={social[s.key]} target="_blank" rel="noreferrer" className={`${card} flex items-center gap-4 p-4 group`}>
            <span className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-sm font-bold text-zinc-600 dark:text-zinc-400 group-hover:bg-accent group-hover:text-white transition-colors flex-shrink-0">
              {s.icon}
            </span>
            <span className="flex-1 text-sm font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-accent transition-colors">{s.label}</span>
            <span className="text-zinc-400 group-hover:text-accent transition-colors">↗</span>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function Contact() {
  const { data: social, loading, error } = useFetch(getSocialProfiles)
  const titleRef = useFadeIn(0)

  const links = SOCIALS.filter(s => social?.[s.key])
  const hasAnything = social?.email || links.length > 0

  return (
    <section id="contact" className="py-24 px-6 max-w-6xl mx-auto">
      <div ref={titleRef} className="fade-up mb-16">
        <p className="section-label">/contact</p>
        <h2 className="font-display text-4xl md:text-5xl text-zinc-800 dark:text-zinc-100 tracking-tight">
          Let's talk
        </h2>
        <p className="mt-4 text-zinc-500 dark:text-zinc-400 max-w-md">
          Whether it's a project, a question, or just a hello — my inbox is always open.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8">
          <Skeleton className="h-72" />
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-16" />)}
          </div>
        </div>
      ) : !hasAnything ? (
        <SectionStatus error={error} empty="Contact details coming soon." />
      ) : (
        <div className={`grid grid-cols-1 gap-8 ${social?.email ? 'lg:grid-cols-[3fr_2fr]' : ''}`}>
          {social?.email && <EmailPanel email={social.email} />}

          {links.length > 0 && (
            <ContactLinks social={social} links={links} heading={social?.email ? 'Or find me on' : 'Find me on'} />
          )}
        </div>
      )}
    </section>
  )
}
