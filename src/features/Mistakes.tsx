import { useState } from 'react'
import { Link } from 'react-router-dom'
import { loadAll, type QRef } from '../lib/content'
import { useAsync } from '../lib/useAsync'
import { AsyncView } from '../components/Async'
import { Rich } from '../components/Rich'
import { QuestionCard } from '../components/quiz/QuestionCard'
import { mistakes } from '../lib/selectors'
import { useStore } from '../store'

export default function Mistakes() {
  const [state, retry] = useAsync('all', loadAll)
  const attempts = useStore((s) => s.attempts)
  const items = useStore((s) => s.items)
  const notes = useStore((s) => s.notes)
  const confidenceOn = useStore((s) => s.settings.confidenceOn)
  const { recordAttempt, amendAttempt, markUnderstood } = useStore.getState()
  const [retrying, setRetrying] = useState<string | null>(null)
  return (
    <>
      <h1>Mistakes notebook</h1>
      <AsyncView state={state} retry={retry}>
        {(all) => {
          const list = mistakes({ attempts, items })
            .map((m) => ({ m, ref: all.questions.get(m.id) }))
            .filter((x): x is { m: ReturnType<typeof mistakes>[number]; ref: QRef } => !!x.ref)
          if (!list.length)
            return (
              <p className="card">
                Nothing here yet. Questions you miss, guess at, or answer wrongly while certain will collect
                here.
              </p>
            )
          const groups = new Map<string, typeof list>()
          for (const x of list) {
            const k = x.ref.lesson.id
            groups.set(k, [...(groups.get(k) ?? []), x])
          }
          const ordered = [...groups.values()].sort(
            (a, b) => Number(b.some((x) => x.m.danger)) - Number(a.some((x) => x.m.danger)),
          )
          return (
            <>
              <p className="muted">
                {list.length} to review. Items marked DANGER were wrong while you were certain.
              </p>
              {ordered.map((g) => (
                <section key={g[0].ref.lesson.id} aria-label={g[0].ref.lesson.title}>
                  <h2>
                    <Link to={`/l/${g[0].ref.lesson.id}`}>{g[0].ref.lesson.title}</Link>
                  </h2>
                  {g.map(({ m, ref }) => (
                    <div key={m.id} className="card mistake" style={{ marginBottom: '.6rem' }}>
                      <p className="small">
                        {m.danger && <strong className="danger">⚠ DANGER </strong>}
                        <span className="muted">{ref.q.tags.join(', ')}</span>
                      </p>
                      {retrying === m.id ? (
                        <QuestionCard
                          q={ref.q}
                          seed={`${m.id}:${Date.now()}`}
                          confidenceOn={confidenceOn}
                          onSubmit={recordAttempt}
                          onAmend={(p) => amendAttempt(m.id, p)}
                          onNext={() => setRetrying(null)}
                          nextLabel="Done"
                        />
                      ) : (
                        <>
                          <Rich md={ref.q.prompt} />
                          <Rich md={ref.q.type === 'explain' ? ref.q.model_answer : ref.q.explanation} />
                          {notes[m.id] && (
                            <p className="small">
                              <em>Your note: {notes[m.id].text}</em>
                            </p>
                          )}
                          <div className="row">
                            <button type="button" className="btn" onClick={() => setRetrying(m.id)}>
                              Retry now
                            </button>
                            <button type="button" className="btn" onClick={() => markUnderstood(m.id)}>
                              Mark as understood
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </section>
              ))}
            </>
          )
        }}
      </AsyncView>
    </>
  )
}
