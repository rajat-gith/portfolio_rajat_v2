import { useState } from 'react'
import { useFetch } from '../hooks/useFetch'
import { useFadeIn } from '../hooks/useFadeIn'
import { getSocialProfiles } from '../services/api'
import { Skeleton } from './Skeleton'
import { SectionStatus } from './SectionStatus'
import { SheetHeader, Note } from './Sheet'
import { Stage } from './Stage'

const SOCIALS = [
  { key: 'linkedin_url', label: 'LinkedIn', code: 'IN' },
  { key: 'github_url', label: 'GitHub', code: 'GH' },
  { key: 'twitter_url', label: 'X / Twitter', code: 'X' },
  { key: 'other_url', labelKey: 'other_label', label: 'Other', code: 'LC' },
]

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
  const ref = useFadeIn(60)
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    if (await copyText(email)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div ref={ref} className="fade-up drafted plate p-7 md:p-8">
      <p className="sheet-label">Primary channel</p>
      <p className="mt-3 font-display text-[2rem] md:text-[2.6rem] leading-tight tracking-tight text-ink break-all select-all">{email}</p>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Roles, collaborations, or a good backend problem. I reply to every one.</p>

      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={onCopy} className="btn-red" aria-live="polite">
          {copied ? 'Copied ✓' : 'Copy email'}
        </button>
        <a href={`mailto:${email}`} className="btn-line">
          Open mail app ↗
        </a>
      </div>
    </div>
  )
}

function ContactLinks({ social, links }) {
  const ref = useFadeIn(120)
  return (
    <div ref={ref} className="fade-up">
      <p className="sheet-label mb-4">Other frequencies</p>
      <ul className="border-t border-ink/25">
        {links.map((s) => (
          <li key={s.key}>
            <a
              href={social[s.key]}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-4 py-3.5 border-b border-ink/25 hover:border-accent transition-colors"
            >
              <span className="grid place-items-center w-9 h-9 shrink-0 rounded-full border border-ink/40 font-mono text-[11px] text-ink group-hover:bg-accent group-hover:border-accent group-hover:text-white dark:group-hover:text-dark-bg transition-colors">
                {s.code}
              </span>
              <span className="flex-1 text-[15px] font-medium text-ink group-hover:text-accent transition-colors">
                {(s.labelKey && social[s.labelKey]) || s.label}
              </span>
              <span className="font-mono text-zinc-400 group-hover:text-accent group-hover:translate-x-0.5 transition">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Contact() {
  const { data: social, loading, error } = useFetch(getSocialProfiles)

  const links = SOCIALS.filter((s) => social?.[s.key])
  const hasAnything = social?.email || links.length > 0

  return (
    <section id="contact" className="py-24 px-6 max-w-6xl mx-auto">
      <SheetHeader
        no="11"
        mark="V"
        kicker="Open a channel"
        title={
          <>
            Suit's built. <span className="italic text-accent">What's next?</span>
          </>
        }
        intro="If you're hiring for backend, platform or integration work, or you just want to talk shop, this is where to reach me."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10 items-end">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-8">
            <Skeleton className="h-64" />
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
          </div>
        ) : !hasAnything ? (
          <SectionStatus error={error} empty="Contact details coming soon." />
        ) : (
          <div className={`grid grid-cols-1 gap-8 ${social?.email ? 'md:grid-cols-[3fr_2fr]' : ''}`}>
            {social?.email && <EmailPanel email={social.email} />}
            {links.length > 0 && <ContactLinks social={social} links={links} />}
          </div>
        )}

        <div className="relative mx-auto w-full max-w-[300px]">
          <Stage name="contact" className="h-[340px] lg:h-[380px]" />
          <Note className="absolute top-0 right-0 text-right max-w-[9rem]">say hi. he waves back.</Note>
        </div>
      </div>
    </section>
  )
}
