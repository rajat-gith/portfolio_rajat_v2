export default function Footer() {
  return (
    <footer className="border-t border-light-border dark:border-dark-border mt-16 py-10 px-6 text-center">
      <div className="max-w-6xl mx-auto">
        <p className="font-display text-lg text-zinc-400 dark:text-zinc-600 mb-1">
          Rajat<span className="text-accent italic">.</span>Nayak
        </p>
        <p className="text-xs text-zinc-400 dark:text-zinc-600">
          Built with React + Tailwind · {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  )
}
