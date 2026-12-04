import { useMemo, useState } from 'react'
import { loadAll, type AllContent } from '../../lib/content'
import { useAsync } from '../../lib/useAsync'
import { AsyncView } from '../../components/Async'
import { FlashCard } from '../../components/FlashCard'
import { buildQueue, type QueueEntry } from '../../lib/srs'
import { useStore } from '../../store'
import type { Card } from '../../types'

export default function Cards() {
  const [state, retry] = useAsync('all', loadAll)
  return (
    <>
      <h1>Flashcards</h1>
      <AsyncView state={state} retry={retry}>
        {(all) => <CardsBody all={all} />}
      </AsyncView>
    </>
  )
}

function CardsBody({ all }: { all: AllContent }) {
  const items = useStore((s) => s.items)
  const [subject, setSubject] = useState('')
  const [run, setRun] = useState<Card[] | null>(null)
  const [now, setNow] = useState(() => Date.now())

  const entries: QueueEntry[] = useMemo(
    () =>
      [...all.cards.values()]
        .filter((c) => !subject || c.subject.id === subject)
        .map((c) => ({ id: c.card.id, lessonId: c.lesson.id, tags: [] })),
    [all, subject],
  )
  const due = useMemo(() => buildQueue(entries, items, now), [entries, items, now])
  const fresh = entries.filter((e) => !items[e.id]?.seen)
  const byId = (id: string) => all.cards.get(id)!.card

  if (run)
    return (
      <CardSession
        initial={run}
        onExit={() => {
          setNow(Date.now())
          setRun(null)
        }}
      />
    )

  return (
    <>
      <label className="form">
        Subject
        <select value={subject} onChange={(e) => setSubject(e.target.value)} style={{ maxWidth: '20rem' }}>
          <option value="">All subjects</option>
          {all.subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      <div className="card" style={{ marginTop: '1rem' }}>
        <p>
          <strong>{due.length}</strong> card{due.length === 1 ? '' : 's'} due, <strong>{fresh.length}</strong>{' '}
          new.
        </p>
        <div className="row">
          <button
            type="button"
            className="btn primary"
            disabled={!due.length}
            onClick={() => setRun(due.map((e) => byId(e.id)))}
          >
            Review due cards
          </button>
          <button
            type="button"
            className="btn"
            disabled={!fresh.length}
            onClick={() => setRun(fresh.slice(0, 15).map((e) => byId(e.id)))}
          >
            Learn 15 new cards
          </button>
        </div>
      </div>
    </>
  )
}

function CardSession({ initial, onExit }: { initial: Card[]; onExit: () => void }) {
  const [queue, setQueue] = useState(initial)
  const [done, setDone] = useState(0)
  const { gradeCard } = useStore.getState()
  const total = initial.length
  if (!queue.length)
    return (
      <section>
        <h2>Session complete</h2>
        <p>{total} cards reviewed.</p>
        <button type="button" className="btn primary" onClick={onExit}>
          Back to cards
        </button>
      </section>
    )
  const card = queue[0]
  return (
    <section aria-label="Flashcard session">
      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label="Session progress"
      >
        <div style={{ width: `${(done / total) * 100}%` }} />
      </div>
      <p className="muted small">{queue.length} left. Space flips; 1 Again, 2 Hard, 3 Good, 4 Easy.</p>
      <FlashCard
        key={card.id + done + queue.length}
        card={card}
        onGrade={(g) => {
          gradeCard(card.id, g)
          if (g === 1) setQueue([...queue.slice(1), card])
          else {
            setQueue(queue.slice(1))
            setDone((d) => d + 1)
          }
        }}
      />
    </section>
  )
}
