import { useState } from 'react'
import { SheetHeader } from '../Sheet'
import MemoryGame from './MemoryGame'
import QuizGame from './QuizGame'
import TypingGame from './TypingGame'
import ReactionGame from './ReactionGame'
import { HTTP_QUESTIONS, OUTPUT_QUESTIONS } from './quizzes'

const GAMES = [
  {
    id: 'memory',
    icon: 'D-01',
    label: 'Stack Memory',
    blurb: 'Flip the cards and match pairs of the tech I work with. The cards come straight from my skills.',
    render: () => <MemoryGame />,
  },
  {
    id: 'http',
    icon: 'D-02',
    label: 'Status Codes',
    blurb: 'I design APIs for a living. Read the scenario and pick the right HTTP status code.',
    render: () => <QuizGame bank={HTTP_QUESTIONS} storageKey="game_http_best" monoOptions />,
  },
  {
    id: 'output',
    icon: 'D-03',
    label: 'Guess the Output',
    blurb: 'JavaScript and Python have their quirks. What does each snippet really print?',
    render: () => <QuizGame bank={OUTPUT_QUESTIONS} storageKey="game_output_best" monoOptions />,
  },
  {
    id: 'typing',
    icon: 'D-04',
    label: 'Code Typing',
    blurb: 'Type one-liners from my everyday stack as fast and accurately as you can.',
    render: () => <TypingGame />,
  },
  {
    id: 'reflex',
    icon: 'D-05',
    label: 'Reflex',
    blurb: 'Click the moment the box turns green. Average human reaction time is about 250ms.',
    render: () => <ReactionGame />,
  },
]

export default function GameHub() {
  const [active, setActive] = useState(GAMES[0].id)
  const game = GAMES.find(g => g.id === active)

  return (
    <section id="game" className="py-24 px-6 max-w-6xl mx-auto">
      <SheetHeader
        no="10"
        mark="T"
        kicker="Training room"
        title="Take a break, run a drill"
        intro="Small games built around what I do. Your best scores stay in this browser."
        className="mb-10"
      />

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
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 text-sm font-medium border transition-colors btn-click ${
                selected
                  ? 'bg-ink text-light-bg dark:text-dark-bg border-ink'
                  : 'bg-light-surface dark:bg-dark-surface border-ink/25 text-zinc-600 dark:text-zinc-300 hover:border-accent hover:text-accent'
              }`}
              style={{ borderRadius: 3 }}
            >
              <span aria-hidden="true" className="font-mono text-[10px] tracking-wider opacity-60">{g.icon}</span>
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
