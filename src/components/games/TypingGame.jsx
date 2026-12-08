import { useState, useEffect, useRef } from 'react'
import { shuffle, useBestScore, Stat } from './utils'

// One-liners from the stack I work with (single line, so no indentation to type).
const SNIPPETS = [
  { lang: 'Express', text: 'app.get("/api/projects", auth, getProjects);' },
  { lang: 'Express', text: 'res.status(429).json({ message: "Too many requests" });' },
  { lang: 'Node.js', text: 'const user = await User.findById(req.params.id);' },
  { lang: 'JavaScript', text: 'const data = await fetch(url).then((res) => res.json());' },
  { lang: 'React', text: 'const [skills, setSkills] = useState([]);' },
  { lang: 'SQL', text: 'SELECT title, created_at FROM projects ORDER BY created_at DESC;' },
  { lang: 'PostgreSQL', text: 'CREATE INDEX idx_projects_user ON projects (user_id);' },
  { lang: 'MongoDB', text: 'db.skills.find({ level: "Advanced" }).sort({ name: 1 });' },
  { lang: 'Python', text: 'names = [s["name"] for s in skills if s["level"] == "Advanced"]' },
  { lang: 'Flask', text: 'return jsonify({"status": "ok"}), 200' },
  { lang: 'Docker', text: 'docker run -d -p 5000:5000 --name cms cms-backend:latest' },
  { lang: 'Git', text: 'git commit -m "fix: resolve public api entities"' },
]

const pickNext = (current) => shuffle(SNIPPETS.filter(s => s !== current))[0]

function wpmFor(chars, ms) {
  return ms > 0 ? Math.round((chars / 5) / (ms / 60000)) : 0
}

export default function TypingGame() {
  const [snippet, setSnippet] = useState(() => pickNext(null))
  const [typed, setTyped] = useState('')
  const [startedAt, setStartedAt] = useState(null)
  const [now, setNow] = useState(0)
  const [result, setResult] = useState(null) // { wpm, accuracy, seconds, newBest }
  const [keystrokes, setKeystrokes] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [best, submitBest] = useBestScore('game_typing_best_wpm', 'higher')
  const inputRef = useRef(null)

  const target = snippet.text
  const finished = result !== null

  // Live clock for the WPM readout.
  useEffect(() => {
    if (!startedAt || finished) return
    const t = setInterval(() => setNow(performance.now()), 250)
    return () => clearInterval(t)
  }, [startedAt, finished])

  function onChange(e) {
    if (finished) return
    const value = e.target.value
    const start = startedAt ?? performance.now()
    if (!startedAt && value) setStartedAt(start)

    // Count only newly typed characters (backspace is free, mistakes stick).
    let keys = keystrokes
    let errs = mistakes
    for (let i = typed.length; i < value.length; i++) {
      keys++
      if (value[i] !== target[i]) errs++
    }
    setKeystrokes(keys)
    setMistakes(errs)
    setTyped(value)

    if (value === target) {
      const ms = performance.now() - start
      const wpm = wpmFor(target.length, ms)
      const accuracy = keys ? Math.round(((keys - errs) / keys) * 100) : 100
      setResult({ wpm, accuracy, seconds: (ms / 1000).toFixed(1), newBest: submitBest(wpm) })
    }
  }

  function restart(nextSnippet = pickNext(snippet)) {
    setSnippet(nextSnippet)
    setTyped('')
    setStartedAt(null)
    setNow(0)
    setResult(null)
    setKeystrokes(0)
    setMistakes(0)
    inputRef.current?.focus()
  }

  const correctSoFar = [...typed].filter((c, i) => c === target[i]).length
  const liveWpm = finished
    ? result.wpm
    : startedAt && now > startedAt ? wpmFor(correctSoFar, now - startedAt) : 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-6 items-start">
      <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-6 md:p-8">
        <div className="flex items-center justify-between mb-4">
          <span className="chip bg-accent/10 text-accent text-xs py-0.5 px-2.5">{snippet.lang}</span>
          <button
            type="button"
            onClick={() => restart()}
            className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-accent transition-colors"
          >
            Skip snippet ↻
          </button>
        </div>

        {/* Target text, coloured as you type */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="p-4 rounded-xl bg-zinc-900 font-mono text-base md:text-lg leading-relaxed whitespace-pre-wrap break-all cursor-text select-none mb-4"
          aria-hidden="true"
        >
          {[...target].map((char, i) => {
            let cls = 'text-zinc-500'
            if (i < typed.length) cls = typed[i] === char ? 'text-green-400' : 'bg-red-500/40 text-red-200'
            const cursor = i === typed.length && !finished ? 'border-l-2 border-accent -ml-[2px]' : ''
            return <span key={i} className={`${cls} ${cursor}`}>{char}</span>
          })}
        </div>

        {finished ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-accent/10 border border-accent/20">
            <p className="text-sm text-zinc-700 dark:text-zinc-200">
              <span className="font-semibold">{result.wpm} WPM</span> · {result.accuracy}% accuracy · {result.seconds}s
              {result.newBest && <span className="block mt-1">🎉 New personal best!</span>}
            </p>
            <button
              type="button"
              onClick={() => restart()}
              className="flex-shrink-0 px-5 py-2.5 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent-hover transition-colors btn-click"
            >
              Next snippet →
            </button>
          </div>
        ) : (
          <>
            <label htmlFor="typing-input" className="sr-only">Type the code snippet</label>
            <input
              id="typing-input"
              ref={inputRef}
              value={typed}
              onChange={onChange}
              onPaste={e => e.preventDefault()}
              maxLength={target.length}
              placeholder="Start typing the code above…"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className="w-full px-4 py-3 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xl font-mono text-sm text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:border-accent transition-colors"
            />
            <p className="mt-2 text-xs text-zinc-400">The timer starts on your first key. Fix mistakes with backspace.</p>
          </>
        )}
      </div>

      <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
        <Stat label="WPM" value={liveWpm} />
        <Stat label="Accuracy" value={finished ? `${result.accuracy}%` : keystrokes ? `${Math.round(((keystrokes - mistakes) / keystrokes) * 100)}%` : null} />
        <Stat label="Best WPM" value={best} />
      </div>
    </div>
  )
}
