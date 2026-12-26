// Shown inside a section when its data could not be loaded or is empty.
export function SectionStatus({ error, empty = 'Nothing here yet.' }) {
  const waking = /timed out|408|502|503|504/i.test(String(error || ''))
  return (
    <div className="border border-dashed border-ink/30 p-8 text-center text-sm text-zinc-500 dark:text-zinc-400" style={{ borderRadius: 3 }}>
      {error ? (
        <>
          <p className="font-medium text-ink mb-1">
            {waking ? 'The server is still waking up.' : "Couldn't load this sheet."}
          </p>
          <p className="text-xs opacity-80">
            {waking ? 'It sleeps when idle and takes up to a minute to start. Refresh in a moment.' : error}
          </p>
        </>
      ) : (
        <p>{empty}</p>
      )}
    </div>
  )
}
