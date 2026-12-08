import { useState } from 'react'
import { useFadeIn } from '../../hooks/useFadeIn'
import MemoryGame from './MemoryGame'
import QuizGame from './QuizGame'
import TypingGame from './TypingGame'
import ReactionGame from './ReactionGame'
import { HTTP_QUESTIONS, OUTPUT_QUESTIONS } from './quizzes'

const GAMES = [
  {
    id: 'memory',
    icon: '🧠',
    label: 'Stack Memory',
    blurb: 'Flip the cards and match pairs of the tech I work with. The cards come straight from my skills.',
    render: () => <MemoryGame />,
  },
  {
    id: 'http',
    icon: '🌐',
    label: 'Status Codes',
    blurb: 'I design APIs for a living. Read the scenario and pick the right HTTP status code.',
    render: () => <QuizGame bank={HTTP_QUESTIONS} storageKey="game_http_best" monoOptions />,
  },
  {
    id: 'output',
    icon: '🤔',
    label: 'Guess the Output',
    blurb: 'JavaScript and Python have their quirks. What does each snippet really print?',
    render: () => <QuizGame bank={OUTPUT_QUESTIONS} storageKey="game_output_best" monoOptions />,
  },
  {
    id: 'typing',
    icon: '⌨️',
    label: 'Code Typing',
    blurb: 'Type one-liners from my everyday stack as fast and accurately as you can.',
    render: () => <TypingGame />,
  },
  {
    id: 'reflex',
    icon: '⚡',
    label: 'Reflex',
    blurb: 'Click the moment the box turns green. Average human reaction time is about 250ms.',
    render: () => <ReactionGame />,
  },
]

export default function GameHub() {
  const [active, setActive] = useState(GAMES[0].id)
  const titleRef = useFadeIn(0)
  const game = GAMES.find(g => g.id === active)

  return (
    <section id="game" className="py-24 px-6 max-w-6xl mx-auto">
      <div ref={titleRef} className="fade-up mb-10">
        <p className="section-label">/play</p>
        <h2 className="font-display text-4xl md:text-5xl text-zinc-800 dark:text-zinc-100 tracking-tight">
          Take a break, play a game
        </h2>
        <p className="mt-4 text-zinc-500 dark:text-zinc-400 max-w-xl">
          A few small games built around what I do. Your best scores are saved in this browser.
        </p>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Games" className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-1 px-1">
        {GAMES.map(g => {
          const selected = g.id === active
          return (
            <button
              key={g.id}
              role="tab"
              id={`tab-${g.id}`}
              aria-selected={selected}
              aria-controls={`panel-${g.id}`}
              onClick={() => setActive(g.id)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors btn-click ${
                selected
                  ? 'bg-accent text-white border-accent shadow-md shadow-accent/20'
                  : 'bg-light-surface dark:bg-dark-surface border-light-border dark:border-dark-border text-zinc-600 dark:text-zinc-300 hover:border-accent hover:text-accent'
              }`}
            >
              <span aria-hidden="true">{g.icon}</span>
              {g.label}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" id={`panel-${game.id}`} aria-labelledby={`tab-${game.id}`}>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">{game.blurb}</p>
        {/* key: remount on switch so each game starts fresh and stops its timers */}
        <div key={game.id}>{game.render()}</div>
      </div>
    </section>
  )
}
