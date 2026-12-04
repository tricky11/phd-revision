import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadAll } from '../../lib/content'
import { useAsync } from '../../lib/useAsync'
import { AsyncView } from '../../components/Async'
import { SessionRunner } from '../SessionRunner'
import { buildQueue, hoursUntil, mastery, SAFETY_MARGIN_HOURS, type QueueEntry } from '../../lib/srs'
import { interviewTime, useStore } from '../../store'
import type { Q } from '../../types'

export default function Review() {
  const [state, retry] = useAsync('all', loadAll)
  const items = useStore((s) => s.items)
  const settings = useStore((s) => s.settings)
  const [session, setSession] = useState<Q[] | null>(null)
  const [now, setNow] = useState(() => Date.now())

  return (
    <>
      <h1>Review</h1>
      <AsyncView state={state} retry={retry}>
        {(all) => (
          <ReviewBody
            all={all}
            items={items}
            now={now}
            session={session}
            setSession={(q) => {
              setNow(Date.now())
              setSession(q)
            }}
            interviewMs={Date.parse(settings.interviewDate) || interviewTime()}
          />
        )}
      </AsyncView>
    </>
  )
}

function ReviewBody({
  all,
  items,
  now,
  session,
  setSession,
  interviewMs,
}: {
  all: Awaited<ReturnType<typeof loadAll>>
  items: ReturnType<typeof useStore.getState>['items']
  now: number
  session: Q[] | null
  setSession: (q: Q[] | null) => void
  interviewMs: number
}) {
  const queue = useMemo(() => {
    const entries: QueueEntry[] = [...all.questions.values()].map((r) => ({
      id: r.q.id,
      lessonId: r.lesson.id,
      tags: r.q.tags,
    }))
    const tagIds = new Map<string, string[]>()
    for (const e of entries) for (const t of e.tags) tagIds.set(t, [...(tagIds.get(t) ?? []), e.id])
    const tagMastery: Record<string, number> = {}
    for (const [t, ids] of tagIds) tagMastery[t] = mastery(ids, items)
    return buildQueue(entries, items, now, tagMastery)
  }, [all, items, now])

  if (session)
    return <SessionRunner questions={session} onExit={() => setSession(null)} exitLabel="Back to review" />

  const hoursLeft = hoursUntil(interviewMs, now)
  const cram = hoursLeft - SAFETY_MARGIN_HOURS <= 0
  const dangerN = queue.filter((e) => items[e.id]?.danger).length
  const qs = queue.map((e) => all.questions.get(e.id)!.q)
  if (!queue.length)
    return (
      <div className="card">
        <p>
          Nothing is due right now.{' '}
          {Object.keys(items).length
            ? 'Come back later, or drill the weakest topics.'
            : 'Answer some questions in a lesson first; missed items will appear here.'}
        </p>
        <div className="row">
          <Link className="btn primary" to="/practice">
            Go to practice
          </Link>
        </div>
      </div>
    )
  return (
    <>
      {cram && (
        <p className="banner">
          Cram mode: less than {SAFETY_MARGIN_HOURS} hours to the interview, so every seen item is always due.
        </p>
      )}
      <div className="card">
        <p>
          <strong>{queue.length}</strong> due
          {dangerN
            ? `, including ${dangerN} danger item${dangerN === 1 ? '' : 's'} (wrong while certain)`
            : ''}
          . Subjects are interleaved.
        </p>
        <div className="row">
          <button type="button" className="btn primary" onClick={() => setSession(qs.slice(0, 20))}>
            Start review ({Math.min(20, qs.length)})
          </button>
          {qs.length > 20 && (
            <button type="button" className="btn" onClick={() => setSession(qs)}>
              Review all {qs.length}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
