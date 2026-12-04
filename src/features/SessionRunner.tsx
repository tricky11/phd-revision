import { useMemo, useState } from 'react'
import { Rich } from '../components/Rich'
import { QuestionCard } from '../components/quiz/QuestionCard'
import type { Result } from '../lib/grading'
import { useStore } from '../store'
import type { Q } from '../types'

/** Runs questions one after another, recording every attempt in the store; shows a summary at the end. */
export function SessionRunner({
  questions: initialQuestions,
  onExit,
  exitLabel = 'Back',
}: {
  questions: Q[]
  onExit: () => void
  exitLabel?: string
}) {
  const [questions, setQuestions] = useState(initialQuestions)
  const [pos, setPos] = useState(0)
  const [res, setRes] = useState<Record<string, Result | 'skipped'>>({})
  const seed = useMemo(() => `sess:${Date.now()}`, [])
  const confidenceOn = useStore((s) => s.settings.confidenceOn)
  const { recordAttempt, amendAttempt } = useStore.getState()
  const [retryKey, setRetryKey] = useState(0)

  if (pos >= questions.length) {
    const correct = questions.filter((q) => res[q.id] === true)
    const missed = questions.filter((q) => res[q.id] !== true)
    return (
      <section aria-label="Session summary">
        <h2>Session complete</h2>
        <p>
          {correct.length}/{questions.length} correct.
        </p>
        {missed.map((q) => (
          <div key={q.id} className="card" style={{ marginBottom: '.6rem' }}>
            <Rich md={q.prompt} />
            <Rich md={q.type === 'explain' ? q.model_answer : q.explanation} />
          </div>
        ))}
        <div className="row">
          {missed.length > 0 && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPos(0)
                setRetryKey((k) => k + 1)
                setRes({})
                setQuestions(missed)
              }}
            >
              Retry missed ({missed.length})
            </button>
          )}
          <button type="button" className="btn primary" onClick={onExit}>
            {exitLabel}
          </button>
        </div>
      </section>
    )
  }
  const q = questions[pos]
  return (
    <section aria-label="Practice session">
      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={pos}
        aria-label="Session progress"
      >
        <div style={{ width: `${(pos / questions.length) * 100}%` }} />
      </div>
      <p className="muted small">
        Question {pos + 1} of {questions.length}
      </p>
      <QuestionCard
        key={`${retryKey}:${q.id}`}
        q={q}
        seed={seed + retryKey}
        confidenceOn={confidenceOn}
        onSubmit={(a) => {
          setRes((r) => ({ ...r, [q.id]: a.correct }))
          recordAttempt(a)
        }}
        onAmend={(p) => {
          if (p.correct !== undefined) setRes((r) => ({ ...r, [q.id]: p.correct! }))
          amendAttempt(q.id, p)
        }}
        onNext={() => setPos((p) => p + 1)}
        onSkip={() => {
          setRes((r) => ({ ...r, [q.id]: 'skipped' }))
          setPos((p) => p + 1)
        }}
        nextLabel={pos === questions.length - 1 ? 'Finish' : 'Continue'}
      />
    </section>
  )
}
