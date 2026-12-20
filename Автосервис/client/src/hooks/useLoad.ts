import { useEffect, useState } from 'react'
import { getErrorMessage } from '../api/client'

export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    load()
      .then((result) => active && setData(result))
      .catch((err: unknown) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [...deps, version])

  return { data, setData, loading, error, reload: () => setVersion((value) => value + 1) }
}
