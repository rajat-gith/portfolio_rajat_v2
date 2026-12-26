import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { askAboutUser, getUserDetails, isApiConfigured, ASK_MAX_LENGTH } from '../services/api'
import { useFetch } from '../hooks/useFetch'

// Any component can open the panel (e.g. the Hero CTA) via openAskAI(question?).
const OPEN_EVENT = 'ask-ai:open'
export const openAskAI = (question) =>
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { question } }))

const SUGGESTIONS = [
  'What is your current role?',
  'Which tech stack do you work with most?',
  'Tell me about a project you are proud of.',
  'Are you open to new opportunities?',
]

// Shown while a request is pending longer than this: the CMS and the copilot
// service run on free tiers and can take up to a minute to wake up.
const SLOW_AFTER_MS = 8000

function friendlyError({ status, error, retryAfterSeconds }) {
  if (status === 400) return error
  if (status === 429) {
    return retryAfterSeconds
      ? `You're asking quickly. Please try again in ${retryAfterSeconds}s.`
      : `You're asking quickly. Please wait a moment and try again.`
  }
  if (status === 408) return 'The server took too long to respond. It may be waking up. Please try again.'
  if (status === 401 || status === 403) return 'The assistant is not available right now.'
  if (status === 0) return "Couldn't reach the server. Check your connection and try again."
  // The CMS returns 502 when the copilot service times out, usually on a cold start.
  if (status >= 502 && status <= 504) return 'The assistant is waking up. Please try again in a few seconds.'
  return "Couldn't get an answer right now. Please try again in a moment."
}

// ─── Minimal answer renderer ──────────────────────────────────────────────────
// The copilot answers with **bold** and bullet lists only. Build React nodes
// instead of injecting HTML, so model output can never inject markup.
function Inline({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i} className="font-semibold text-zinc-800 dark:text-zinc-100">{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/

function Answer({ text }) {
  const blocks = []
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd()
    if (!line.trim()) continue
    if (BULLET.test(line)) {
      const last = blocks[blocks.length - 1]
      const item = line.replace(BULLET, '')
      if (last?.type === 'list') last.items.push(item)
      else blocks.push({ type: 'list', items: [item] })
    } else {
      blocks.push({ type: 'p', text: line.trim() })
    }
  }

  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.type === 'list' ? (
          <ul key={i} className="list-disc pl-5 space-y-1 marker:text-accent">
            {b.items.map((item, j) => <li key={j}><Inline text={item} /></li>)}
          </ul>
        ) : (
          <p key={i}><Inline text={b.text} /></p>
        ),
      )}
    </div>
  )
}

function Sources({ sources }) {
  const named = sources.filter(s => s.title || s.section || s.snippet)
  if (!named.length) return null
  return (
    <details className="mt-3 text-xs group">
      <summary className="cursor-pointer select-none text-zinc-400 hover:text-accent transition-colors list-none">
        <span className="inline-block transition-transform group-open:rotate-90 mr-1">›</span>
        Based on {named.length} {named.length === 1 ? 'source' : 'sources'} from the profile
      </summary>
      <ul className="mt-2 space-y-2">
        {named.map((s, i) => (
          <li key={i} className="border-l-2 border-accent/30 pl-2">
            <p className="font-medium text-zinc-600 dark:text-zinc-300">
              {[s.section, s.title].filter(Boolean).join(' · ') || 'Profile'}
            </p>
            {s.snippet && <p className="text-zinc-400 line-clamp-2">{s.snippet}</p>}
          </li>
        ))}
      </ul>
    </details>
  )
}

function TypingDots() {
  return (
    <span className="inline-flex gap-1" aria-hidden="true">
      {[0, 150, 300].map(d => (
        <span key={d} className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
      ))}
    </span>
  )
}

// ─── Widget ───────────────────────────────────────────────────────────────────
let nextId = 1

export default function AskAI() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([]) // { id, role: 'user'|'assistant'|'error', text, ... }
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [slow, setSlow] = useState(false)

  const { data: user } = useFetch(getUserDetails)
  const firstName = user?.first_name || ''

  const inputRef = useRef(null)
  const listRef = useRef(null)
  const launcherRef = useRef(null)
  const pendingRef = useRef(false)

  const ask = useCallback(async (raw) => {
    const question = raw.trim()
    if (!question || pendingRef.current) return

    pendingRef.current = true
    setPending(true)
    setSlow(false)
    setInput('')
    setMessages(m => [...m, { id: nextId++, role: 'user', text: question }])

    const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS)
    const res = await askAboutUser(question)
    clearTimeout(slowTimer)

    setMessages(m => [
      ...m,
      res.data?.answer
        ? { id: nextId++, role: 'assistant', text: res.data.answer, sources: res.data.sources, lowConfidence: res.data.lowConfidence }
        : { id: nextId++, role: 'error', text: res.data ? "I couldn't come up with an answer to that." : friendlyError(res), question },
    ])
    pendingRef.current = false
    setPending(false)
    setSlow(false)
  }, [])

  // Open requests from elsewhere on the page, optionally with a question.
  useEffect(() => {
    const onOpen = (e) => {
      setOpen(true)
      const q = e.detail?.question
      if (q) ask(q)
    }
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [ask])

  // Focus the input on open; Escape closes and returns focus to the launcher.
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        launcherRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, pending, open])

  if (!isApiConfigured) return null

  const onSubmit = (e) => {
    e.preventDefault()
    ask(input)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      ask(input)
    }
  }

  const about = firstName ? `about ${firstName}` : 'about me'

  return (
    <>
      {/* Launcher */}
      <button
        ref={launcherRef}
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls="ask-ai-panel"
        className={`fixed bottom-5 right-5 z-50 h-10 pl-3 pr-4 border border-ink bg-ink text-light-bg dark:text-dark-bg text-sm font-semibold flex items-center gap-2.5 hover:bg-accent hover:border-accent transition-colors btn-click ${
          open ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{ borderRadius: 3 }}
      >
        <span aria-hidden="true" className="relative flex w-2.5 h-2.5">
          <span className="absolute inset-0 rounded-full bg-reactor/60 animate-ping" style={{ animationDuration: '2.4s' }} />
          <span className="relative w-2.5 h-2.5 rounded-full bg-reactor" />
        </span>
        Ask VEDA
      </button>

      {/* Panel */}
      <div
        id="ask-ai-panel"
        role="dialog"
        aria-label={`Ask VEDA ${about}`}
        className={`${open ? 'flex' : 'hidden'} fixed bottom-5 right-5 z-[60] w-[min(24rem,calc(100vw-2.5rem))] h-[min(36rem,calc(100dvh-6rem))] flex-col bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl shadow-2xl overflow-hidden animate-fadeUp`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-light-border dark:border-dark-border">
          <span className="relative grid place-items-center w-9 h-9 rounded-full border border-ink/40" aria-hidden="true">
            <span className="w-3 h-3 rounded-full bg-reactor ring-4 ring-reactor/20" />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 truncate">VEDA · onboard assistant</p>
            <p className="text-xs text-zinc-400 truncate">Answers {about} from this portfolio's content</p>
          </div>
          {messages.length > 0 && !pending && (
            <button
              onClick={() => setMessages([])}
              className="text-xs text-zinc-400 hover:text-accent transition-colors px-2 py-1"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => { setOpen(false); launcherRef.current?.focus() }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 text-sm" aria-live="polite">
          {messages.length === 0 && (
            <div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
                I'm VEDA, the assistant built into this suit. Ask me anything {about}: experience, skills, projects, education and more.
              </p>
              <div className="flex flex-col items-start gap-2">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="text-left text-xs px-3 py-2 rounded-xl border border-light-border dark:border-dark-border text-zinc-600 dark:text-zinc-300 hover:border-accent hover:text-accent transition-colors btn-click"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map(m =>
            m.role === 'user' ? (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[85%] bg-accent text-white rounded-2xl rounded-br-md px-3.5 py-2 whitespace-pre-wrap break-words">
                  {m.text}
                </p>
              </div>
            ) : m.role === 'error' ? (
              <div key={m.id} className="max-w-[90%] rounded-2xl rounded-bl-md px-3.5 py-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300">
                <p>{m.text}</p>
                <button
                  onClick={() => ask(m.question)}
                  disabled={pending}
                  className="mt-1.5 text-xs font-semibold underline underline-offset-2 disabled:opacity-50"
                >
                  Try again
                </button>
              </div>
            ) : (
              <div key={m.id} className="max-w-[90%] rounded-2xl rounded-bl-md px-3.5 py-2.5 bg-light-bg2 dark:bg-dark-bg2 text-zinc-700 dark:text-zinc-300 leading-relaxed break-words">
                <Answer text={m.text} />
                {m.lowConfidence && (
                  <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                    The portfolio doesn't say much about this, so treat this answer with care.
                  </p>
                )}
                <Sources sources={m.sources} />
              </div>
            ),
          )}

          {pending && (
            <div className="max-w-[90%] rounded-2xl rounded-bl-md px-3.5 py-3 bg-light-bg2 dark:bg-dark-bg2 text-zinc-500">
              <TypingDots />
              <span className="sr-only">Thinking…</span>
              {slow && (
                <p className="mt-2 text-xs text-zinc-400">
                  Waking up the server. This can take up to a minute the first time.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={onSubmit} className="border-t border-light-border dark:border-dark-border p-3 flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            maxLength={ASK_MAX_LENGTH}
            placeholder="Ask a question…"
            aria-label="Your question"
            className="flex-1 resize-none max-h-32 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xl px-3 py-2.5 text-sm text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-accent transition-colors"
          />
          <button
            type="submit"
            disabled={pending || !input.trim()}
            className="h-10 px-4 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors btn-click disabled:opacity-40 disabled:pointer-events-none"
          >
            Send
          </button>
        </form>
      </div>
    </>
  )
}
