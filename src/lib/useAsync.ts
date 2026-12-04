import { useEffect, useState } from 'react'

export type Async<T> = { status: 'loading' } | { status: 'error'; error: Error } | { status: 'ok'; data: T }

/** Runs `fn` whenever `key` changes; `retry` re-runs it. Results from a stale key are ignored. */
export function useAsync<T>(key: string, fn: () => Promise<T>): [Async<T>, () => void] {
  const [tick, setTick] = useState(0)
  const runKey = `${key}#${tick}`
  const [res, setRes] = useState<{ key: string; state: Async<T> } | null>(null)
  useEffect(() => {
    let live = true
    fn().then(
      (data) => live && setRes({ key: runKey, state: { status: 'ok', data } }),
      (error) => live && setRes({ key: runKey, state: { status: 'error', error } }),
    )
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey])
  return [res && res.key === runKey ? res.state : { status: 'loading' }, () => setTick((t) => t + 1)]
}
