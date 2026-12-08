import { useState, useRef, useEffect } from 'react'

const STATES = { idle: 'idle', waiting: 'waiting', ready: 'ready', result: 'result' }

export default function ReactionGame() {
  const [gameState, setGameState] = useState(STATES.idle)
  const [reactionTime, setReactionTime] = useState(null)
  const [scores, setScores] = useState([])
  const [tooEarly, setTooEarly] = useState(false)
  const startRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  function startGame() {
    setTooEarly(false)
    setGameState(STATES.waiting)
    const wait = 2000 + Math.random() * 3000
    timerRef.current = setTimeout(() => {
      setGameState(STATES.ready)
      startRef.current = performance.now()
    }, wait)
  }

  function handleClick() {
    if (gameState === STATES.idle || gameState === STATES.result) {
      startGame()
      return
    }
    if (gameState === STATES.waiting) {
      clearTimeout(timerRef.current)
      setTooEarly(true)
      setGameState(STATES.result)
      return
    }
    if (gameState === STATES.ready) {
      const ms = Math.round(performance.now() - startRef.current)
      setReactionTime(ms)
      setScores(s => [ms, ...s].slice(0, 5))
      setGameState(STATES.result)
    }
  }

  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null
  const best = scores.length ? Math.min(...scores) : null

  function getColor() {
    if (gameState === STATES.waiting) return 'bg-yellow-400 dark:bg-yellow-500'
    if (gameState === STATES.ready) return 'bg-green-400 dark:bg-green-500'
    if (gameState === STATES.result && tooEarly) return 'bg-red-400 dark:bg-red-500'
    if (gameState === STATES.result) return 'bg-accent'
    return 'bg-zinc-100 dark:bg-zinc-800'
  }

  function getLabel() {
    if (gameState === STATES.idle) return { top: '⚡ Reaction Time Test', bottom: 'Click to start' }
    if (gameState === STATES.waiting) return { top: 'Wait for green...', bottom: "Don't click yet!" }
    if (gameState === STATES.ready) return { top: 'CLICK!', bottom: 'NOW!' }
    if (tooEarly) return { top: 'Too early! 😬', bottom: 'Click to try again' }
    return { top: `${reactionTime}ms`, bottom: 'Click to play again' }
  }

  const label = getLabel()

  function getRating(ms) {
    if (ms < 180) return '🚀 Superhuman'
    if (ms < 220) return '⚡ Very fast'
    if (ms < 270) return '✅ Above average'
    if (ms < 350) return '🙂 Average'
    return '🐢 Keep practicing'
  }

  return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Game board */}
          <button
            onClick={handleClick}
            className={`w-full h-64 rounded-2xl flex flex-col items-center justify-center cursor-pointer select-none transition-all duration-200 btn-click border border-transparent ${getColor()}`}
          >
            <span className={`font-display text-4xl mb-2 ${gameState === STATES.idle || gameState === STATES.result ? 'text-zinc-800 dark:text-zinc-100' : 'text-white'}`}>
              {label.top}
            </span>
            <span className={`text-sm font-medium ${gameState === STATES.idle || gameState === STATES.result ? 'text-zinc-500 dark:text-zinc-400' : 'text-white/80'}`}>
              {label.bottom}
            </span>
          </button>

          {/* Stats */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-5">
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Best</p>
                <p className="font-display text-3xl text-zinc-800 dark:text-zinc-100">
                  {best ? `${best}ms` : '—'}
                </p>
              </div>
              <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-5">
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Average</p>
                <p className="font-display text-3xl text-zinc-800 dark:text-zinc-100">
                  {avg ? `${avg}ms` : '—'}
                </p>
              </div>
            </div>

            {/* Recent scores */}
            {scores.length > 0 && (
              <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-5">
                <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-3">Recent scores</p>
                <div className="space-y-2">
                  {scores.map((s, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex-1 mr-3 h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-accent transition-all duration-500"
                          style={{ width: `${Math.max(10, 100 - (s / 5))}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2 min-w-fit">
                        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{s}ms</span>
                        {i === 0 && <span className="text-xs text-zinc-400">{getRating(s)}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-zinc-400 text-center">
              Average human reaction time is ~250ms
            </p>
          </div>
        </div>
  )
}
