import type { ReactNode } from 'react'
import type { Async } from '../lib/useAsync'

export function AsyncView<T>({
  state,
  retry,
  children,
}: {
  state: Async<T>
  retry: () => void
  children: (d: T) => ReactNode
}) {
  if (state.status === 'loading')
    return (
      <p role="status" className="muted">
        Loading…
      </p>
    )
  if (state.status === 'error')
    return (
      <div role="alert" className="card">
        <p>Could not load content: {state.error.message}</p>
        <button className="btn" onClick={retry}>
          Retry
        </button>
      </div>
    )
  return <>{children(state.data)}</>
}
