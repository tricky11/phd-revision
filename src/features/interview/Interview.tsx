import { useEffect, useMemo, useRef, useState } from 'react'
import { loadAll, type AllContent } from '../../lib/content'
import { useAsync } from '../../lib/useAsync'
import { AsyncView } from '../../components/Async'
import { Rich } from '../../components/Rich'
import { gradeExplain } from '../../lib/grading'
import { weakness } from '../../lib/practice'
import { useStore } from '../../store'
import type { Explain } from '../../types'

export default function Interview() {
  const [state, retry] = useAsync('all', loadAll)
  return (
    <>
      <h1>Mock interview</h1>
      <AsyncView state={state} retry={retry}>
        {(all) => <Body all={all} />}
      </AsyncView>
    </>
  )
}

function Body({ all }: { all: AllContent }) {
  const items = useStore((s) => s.items)
  const attempts = useStore((s) => s.attempts)
  const seconds = useStore((s) => s.settings.interviewSeconds)
  const { updateSettings } = useStore.getState()
  const [subject, setSubject] = useState('')
  const [count, setCount] = useState(5)
  const [run, setRun] = useState<Explain[] | null>(null)

  const pool = useMemo(
    () =>
      [...all.questions.values()].filter(
        (r) => r.q.type === 'explain' && (!subject || r.subject.id === subject),
      ),
    [all, subject],
  )
  if (run) return <Session list={run} seconds={seconds} onExit={() => setRun(null)} />
  return (
    <>
      <p className="muted">
        Answer out loud as you would to the panel. Reveal the model answer, tick what you actually covered,
        and the misses go to Mistakes and Review.
      </p>
      <div className="form wide">
        <label>
          Subject
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">All subjects</option>
            {all.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Questions
          <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={0}>All ({pool.length})</option>
          </select>
        </label>
        <label>
          Time per answer (seconds)
          <input
            type="number"
            min={15}
            max={600}
            value={seconds}
            onChange={(e) =>
              updateSettings({ interviewSeconds: Math.max(15, Math.min(600, Number(e.target.value) || 90)) })
            }
          />
        </label>
        <button
          type="button"
          className="btn primary"
          disabled={!pool.length}
          onClick={() => {
            const sorted = pool
              .map((r) => ({ q: r.q as Explain, w: weakness(r.q.id, items[r.q.id], attempts) }))
              .sort((a, b) => b.w - a.w)
              .map((x) => x.q)
            setRun(count ? sorted.slice(0, count) : sorted)
          }}
        >
          Start ({pool.length} available)
        </button>
      </div>
    </>
  )
}

const fmt = (s: number) => `${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`

function Session({ list, seconds, onExit }: { list: Explain[]; seconds: number; onExit: () => void }) {
  const [pos, setPos] = useState(0)
  const [scores, setScores] = useState<number[]>([])
  if (pos >= list.length) {
    const total = scores.reduce((a, b) => a + b, 0)
    return (
      <section aria-label="Interview summary">
        <h2>Interview finished</h2>
        <p>
          Score {total} of {list.length * 2}.
        </p>
        <button type="button" className="btn primary" onClick={onExit}>
          Back
        </button>
      </section>
    )
  }
  return (
    <section aria-label="Interview question">
      <p className="muted small">
        Question {pos + 1} of {list.length}
      </p>
      <Question
        key={list[pos].id}
        q={list[pos]}
        seconds={seconds}
        onScore={(s) => {
          setScores((x) => [...x, s])
          setPos((p) => p + 1)
        }}
      />
    </section>
  )
}

function Question({ q, seconds, onScore }: { q: Explain; seconds: number; onScore: (s: number) => void }) {
  const [started, setStarted] = useState<number | null>(null)
  const [tick, setTick] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [ticked, setTicked] = useState<number[]>([])
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState<number | null>(null)
  const t0 = useRef(Date.now())
  const { recordAttempt } = useStore.getState()

  useEffect(() => {
    if (started === null || revealed) return
    const id = setInterval(() => setTick((t) => t + 1), 250)
    return () => clearInterval(id)
  }, [started, revealed])

  const elapsed = started === null ? 0 : Math.floor((Date.now() - started) / 1000)
  void tick
  const left = seconds - elapsed
  const g = gradeExplain(q, ticked)
  const score = g.result === true ? 2 : g.result === 'partial' ? 1 : 0

  return (
    <div className="card">
      <Rich md={q.prompt} />
      <div className="timer" role="timer" aria-label="Answer timer">
        {started === null ? fmt(seconds) : left >= 0 ? fmt(left) : `+${fmt(left)} over`}
      </div>
      {left < 0 && started !== null && !revealed && (
        <p className="small" role="status">
          Time is up. Wrap up your answer, then reveal.
        </p>
      )}
      <label className="block">
        <span className="small muted">Notes (optional)</span>
        <textarea className="note" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <div className="row" style={{ marginTop: '.6rem' }}>
        {started === null && (
          <button type="button" className="btn primary" onClick={() => setStarted(Date.now())}>
            Start timer
          </button>
        )}
        {!revealed && (
          <button type="button" className="btn" onClick={() => setRevealed(true)}>
            Reveal
          </button>
        )}
      </div>
      {revealed && (
        <>
          <h3 className="small">Model answer</h3>
          <Rich md={q.model_answer} />
          <h3 className="small">What did you cover?</h3>
          <ul className="rubric">
            {q.rubric.map((r, i) => (
              <li key={i}>
                <label>
                  <input
                    type="checkbox"
                    disabled={saved !== null}
                    checked={ticked.includes(i)}
                    onChange={() => setTicked((t) => (t.includes(i) ? t.filter((x) => x !== i) : [...t, i]))}
                  />{' '}
                  <Rich md={r} inline />
                </label>
              </li>
            ))}
          </ul>
          <p>
            Score: {ticked.length}/{q.rubric.length} covered → {score}/2
          </p>
          {saved === null ? (
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                recordAttempt({
                  questionId: q.id,
                  correct: g.result,
                  hinted: false,
                  ms: Date.now() - t0.current,
                  response: { type: 'explain', ticked, notes },
                })
                setSaved(score)
              }}
            >
              Save score
            </button>
          ) : (
            <button type="button" className="btn primary" onClick={() => onScore(saved)}>
              Next
            </button>
          )}
        </>
      )}
    </div>
  )
}
