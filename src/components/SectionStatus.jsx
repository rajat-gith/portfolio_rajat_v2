// Shown inside a section when its data could not be loaded or is empty.
export function SectionStatus({ error, empty = 'Nothing here yet.' }) {
  return (
    <div className="rounded-2xl border border-dashed border-light-border dark:border-dark-border p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
      {error ? (
        <>
          <p className="font-medium text-zinc-600 dark:text-zinc-300 mb-1">Couldn't load this section.</p>
          <p className="text-xs opacity-80">{error}</p>
        </>
      ) : (
        <p>{empty}</p>
      )}
    </div>
  )
}
