import { useState, useEffect, useMemo, useRef } from 'react'
import { useFetch } from '../../hooks/useFetch'
import { getSkills } from '../../services/api'
import { Skeleton } from '../Skeleton'
import { shuffle, useBestScore, Stat } from './utils'

const PAIRS = 6
// Used only if the CMS skills can't be loaded.
const FALLBACK_SKILLS = ['React', 'NodeJS', 'Python', 'Docker', 'PostgreSQL', 'MongoDB', 'Express', 'AWS']

function newDeck(pool) {
  const picked = shuffle(pool).slice(0, PAIRS)
  return shuffle([...picked, ...picked]).map((name, id) => ({ id, name, matched: false }))
}

export default function MemoryGame() {
  const { data: skills, loading } = useFetch(getSkills)
  const [best, submitBest] = useBestScore('game_memory_best_moves', 'lower')

  // Skill name → level ("Advanced", …), shown on matched cards.
  const levels = useMemo(
    () => Object.fromEntries((skills || []).map(s => [s.name, s.level])),
    [skills],
  )
  const pool = useMemo(() => {
    const names = [...new Set((skills || []).map(s => s.name).filter(Boolean))]
    return names.length >= PAIRS ? names : FALLBACK_SKILLS
  }, [skills])

  const [deck, setDeck] = useState([])
  const [open, setOpen] = useState([])
  const [moves, setMoves] = useState(0)
  const [startedAt, setStartedAt] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [won, setWon] = useState(false)
  const [newBest, setNewBest] = useState(false)
  const flipBack = useRef(null)

  function reset() {
    clearTimeout(flipBack.current)
    setDeck(newDeck(pool))
    setOpen([])
    setMoves(0)
    setStartedAt(null)
    setElapsed(0)
    setWon(false)
    setNewBest(false)
  }

  // Deal once skills have loaded (or failed → fallback list).
  useEffect(() => {
    if (!loading) reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, pool])

  useEffect(() => () => clearTimeout(flipBack.current), [])

  // Timer while playing.
  useEffect(() => {
    if (!startedAt || won) return
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500)
    return () => clearInterval(t)
  }, [startedAt, won])

  function flip(i) {
    const card = deck[i]
    if (won || open.length === 2 || card.matched || open.includes(i)) return
    if (!startedAt) setStartedAt(Date.now())

    const nextOpen = [...open, i]
    setOpen(nextOpen)
    if (nextOpen.length < 2) return

    const moveCount = moves + 1
    setMoves(moveCount)
    const [a, b] = nextOpen
    if (deck[a].name === deck[b].name) {
      const nextDeck = deck.map((c, k) => (k === a || k === b ? { ...c, matched: true } : c))
      setDeck(nextDeck)
      setOpen([])
      if (nextDeck.every(c => c.matched)) {
        setWon(true)
        setElapsed(Math.floor((Date.now() - (startedAt ?? Date.now())) / 1000))
        setNewBest(submitBest(moveCount))
      }
    } else {
      flipBack.current = setTimeout(() => setOpen([]), 800)
    }
  }

  if (loading || deck.length === 0) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {Array.from({ length: PAIRS * 2 }, (_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-6 items-start">
      <div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {deck.map((card, i) => {
            const faceUp = card.matched || open.includes(i)
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => flip(i)}
                aria-label={faceUp ? card.name : 'Hidden card'}
                className={`h-24 rounded-2xl border flex flex-col items-center justify-center p-2 text-center transition-all duration-300 btn-click select-none ${
                  card.matched
                    ? 'bg-accent/10 border-accent/30 text-accent'
                    : faceUp
                      ? 'bg-light-surface dark:bg-dark-surface border-accent text-zinc-800 dark:text-zinc-100 shadow-md'
                      : 'bg-zinc-100 dark:bg-zinc-800 border-light-border dark:border-dark-border text-accent hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                {faceUp ? (
                  <>
                    <span className="text-sm font-semibold leading-tight break-words">{card.name}</span>
                    {card.matched && levels[card.name] && (
                      <span className="text-[10px] uppercase tracking-wider opacity-70 mt-1">{levels[card.name]}</span>
                    )}
                  </>
                ) : (
                  <span className="font-mono text-lg font-bold">&lt;/&gt;</span>
                )}
              </button>
            )
          })}
        </div>

        {won && (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-accent/10 border border-accent/20">
            <p className="text-sm text-zinc-700 dark:text-zinc-200">
              <span className="font-semibold">Solved in {moves} moves, {elapsed}s.</span>{' '}
              {newBest ? '🎉 New personal best!' : 'These are all tools I use day to day.'}
            </p>
            <button
              type="button"
              onClick={reset}
              className="flex-shrink-0 px-5 py-2.5 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent-hover transition-colors btn-click"
            >
              Shuffle again ↻
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
        <Stat label="Moves" value={moves} />
        <Stat label="Time" value={`${elapsed}s`} />
        <Stat label="Best (moves)" value={best} />
      </div>
    </div>
  )
}
