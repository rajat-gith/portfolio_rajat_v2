import { useState } from 'react'
import { shuffle, useBestScore, Stat } from './utils'

const LANG_STYLES = {
  JavaScript: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  Python: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
}

function buildRound(bank, rounds) {
  return shuffle(bank)
    .slice(0, rounds)
    .map(q => ({ ...q, options: shuffle(q.options) }))
}

function rating(score, total) {
  const pct = score / total
  if (pct === 1) return '🏆 Flawless'
  if (pct >= 0.75) return '🚀 Senior energy'
  if (pct >= 0.5) return '✅ Solid'
  if (pct >= 0.25) return '🙂 Getting there'
  return '📚 Time to read the docs'
}

// Multiple-choice quiz. `monoOptions` renders answers in a code font.
export default function QuizGame({ bank, rounds = 8, storageKey, monoOptions = false }) {
  const [questions, setQuestions] = useState(() => buildRound(bank, rounds))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [done, setDone] = useState(false)
  const [newBest, setNewBest] = useState(false)
  const [best, submitBest] = useBestScore(storageKey, 'higher')

  const q = questions[index]
  const total = questions.length
  const answered = picked !== null

  function choose(option) {
    if (answered) return
    setPicked(option)
    if (option === q.answer) {
      setScore(s => s + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
    }
  }

  function next() {
    if (index + 1 < total) {
      setIndex(i => i + 1)
      setPicked(null)
    } else {
      // Save the score either way, but don't celebrate a zero.
      setNewBest(submitBest(score) && score > 0)
      setDone(true)
    }
  }

  function restart() {
    setQuestions(buildRound(bank, rounds))
    setIndex(0)
    setPicked(null)
    setScore(0)
    setStreak(0)
    setDone(false)
    setNewBest(false)
  }

  if (done) {
    return (
      <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-10 text-center">
        <p className="text-xs uppercase tracking-widest text-zinc-400 mb-3">Your score</p>
        <p className="font-display text-6xl text-zinc-800 dark:text-zinc-100 mb-2">
          {score}<span className="text-zinc-400 text-4xl">/{total}</span>
        </p>
        <p className="text-lg text-zinc-600 dark:text-zinc-300 mb-1">{rating(score, total)}</p>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">
          {newBest ? '🎉 New personal best!' : `Best: ${best ?? score}/${total}`}
        </p>
        <button
          type="button"
          onClick={restart}
          className="px-6 py-3 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent-hover transition-colors btn-click shadow-md shadow-accent/20"
        >
          Play again ↻
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-6 items-start">
      <div className="bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-2xl p-6 md:p-8">
        {/* Progress */}
        <div className="flex items-center justify-between mb-3 text-xs text-zinc-500 dark:text-zinc-400">
          <span>Question {index + 1} of {total}</span>
          {streak >= 2 && <span className="text-accent font-semibold">🔥 {streak} in a row</span>}
        </div>
        <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 mb-6 overflow-hidden">
          <div className="h-full bg-accent transition-all duration-300" style={{ width: `${(index / total) * 100}%` }} />
        </div>

        {/* Question */}
        <div className="flex items-center gap-2 mb-3">
          {q.lang && (
            <span className={`chip text-xs py-0.5 px-2.5 ${LANG_STYLES[q.lang] || 'bg-zinc-100 dark:bg-zinc-800'}`}>{q.lang}</span>
          )}
          <p className="font-semibold text-zinc-800 dark:text-zinc-100">{q.prompt}</p>
        </div>
        {q.code && (
          <pre className="mb-6 p-4 rounded-xl bg-zinc-900 text-zinc-100 text-sm font-mono overflow-x-auto leading-relaxed">
            <code>{q.code}</code>
          </pre>
        )}

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          {q.options.map(option => {
            const isAnswer = option === q.answer
            const isPicked = option === picked
            let style = 'border-light-border dark:border-dark-border hover:border-accent hover:text-accent'
            if (answered && isAnswer) style = 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
            else if (answered && isPicked) style = 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300'
            else if (answered) style = 'border-light-border dark:border-dark-border opacity-50'
            return (
              <button
                key={option}
                type="button"
                onClick={() => choose(option)}
                disabled={answered}
                className={`text-left px-4 py-3 rounded-xl border text-sm font-medium text-zinc-700 dark:text-zinc-200 transition-colors btn-click disabled:cursor-default ${monoOptions ? 'font-mono' : ''} ${style}`}
              >
                {option}
                {answered && isAnswer && ' ✓'}
                {answered && isPicked && !isAnswer && ' ✗'}
              </button>
            )
          })}
        </div>

        {/* Feedback */}
        {answered && (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <span className="font-semibold text-zinc-800 dark:text-zinc-100">
                {picked === q.answer ? 'Correct! ' : 'Not quite. '}
              </span>
              {q.explain}
            </p>
            <button
              type="button"
              onClick={next}
              className="flex-shrink-0 px-5 py-2.5 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent-hover transition-colors btn-click"
            >
              {index + 1 < total ? 'Next →' : 'See score'}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
        <Stat label="Score" value={`${score}/${total}`} />
        <Stat label="Best" value={best !== null ? `${best}/${total}` : null} />
      </div>
    </div>
  )
}
