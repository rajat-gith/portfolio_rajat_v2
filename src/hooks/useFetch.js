import { useState, useEffect } from 'react'
import { onCmsUpdate } from '../services/api'

// Runs an api.js getter and re-runs it when the CMS cache gets fresher data
// (see "stale-while-revalidate" in api.js). Getters are memoised there, so a
// re-run costs nothing but a re-render.
export function useFetch(apiFn) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    const run = () =>
      apiFn()
        .then(res => {
          if (!cancelled) {
            setData(res.data)
            setError(res.error)
          }
        })
        .catch(err => {
          if (!cancelled) setError(err.message)
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })

    run()
    const unsubscribe = onCmsUpdate(run)
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  return { data, loading, error }
}
