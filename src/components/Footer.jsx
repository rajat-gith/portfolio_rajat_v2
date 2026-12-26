import { ME } from '../story/story'

// The reactor, engraved like the one from the films: "Proof that ___ has a heart."
function Reactor() {
  return (
    <svg viewBox="0 0 120 120" className="w-28 h-28 text-ink" aria-hidden="true">
      <defs>
        <path id="engrave" d="M60 60 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeOpacity="0.55" />
      <circle cx="60" cy="60" r="38" fill="none" stroke="currentColor" strokeOpacity="0.4" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x="57" y="24" width="6" height="11" rx="1" fill="none" stroke="currentColor" strokeOpacity="0.5" transform={`rotate(${i * 36} 60 60)`} />
      ))}
      <circle cx="60" cy="60" r="17" className="fill-reactor/25" stroke="rgb(var(--reactor))" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="8" className="fill-reactor" />
      <text className="font-mono" fontSize="6.4" letterSpacing="1.2" fill="currentColor" opacity="0.7">
        <textPath href="#engrave">PROOF THAT {ME.short.toUpperCase()} HAS A HEART · PROOF THAT {ME.short.toUpperCase()} HAS A HEART ·</textPath>
      </text>
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-ink/30 px-6 py-14">
      <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-[auto_1fr_auto] items-center">
        <Reactor />
        <div>
          <p className="font-display text-3xl text-ink">
            {ME.name.split(' ')[0]}
            <span className="italic text-accent"> {ME.name.split(' ').slice(1).join(' ')}</span>
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Drawn by hand in React and three.js. No templates were harmed.
          </p>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 md:text-right space-y-1">
          <p>End of drawing · {ME.build}</p>
          <p>© {new Date().getFullYear()} · All sheets</p>
          <p className="text-accent">Rev. next: in progress</p>
        </div>
      </div>
    </footer>
  )
}
