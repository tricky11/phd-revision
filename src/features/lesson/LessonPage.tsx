import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { loadLesson } from '../../lib/content'
import { useAsync } from '../../lib/useAsync'
import { AsyncView } from '../../components/Async'
import { Rich } from '../../components/Rich'
import { FlashCard } from '../../components/FlashCard'
import { QuestionCard, type AttemptInput } from '../../components/quiz/QuestionCard'
import { useStore } from '../../store'
import type { Item, Lesson, Q, Subject } from '../../types'
import type { Result } from '../../lib/grading'

export default function LessonPage() {
  const { lessonId = '' } = useParams()
  const [state, retry] = useAsync('lesson:' + lessonId, () => loadLesson(lessonId))
  return (
    <AsyncView state={state} retry={retry}>
      {({ subject, lesson }) => <Player key={lesson.id} subject={subject} lesson={lesson} />}
    </AsyncView>
  )
}

interface QResult {
  q: Q
  result: Result | 'skipped'
}

function Player({ subject, lesson }: { subject: Subject; lesson: Lesson }) {
  const [round, setRound] = useState<{ items: Item[]; n: number }>({ items: lesson.items, n: 0 })
  const [pos, setPos] = useState(0)
  const [results, setResults] = useState<Record<string, QResult>>({})
  const started = useRef(Date.now())
  const seed = useMemo(() => `${lesson.id}:${Date.now()}`, [lesson.id])
  const confidenceOn = useStore((s) => s.settings.confidenceOn)
  const { recordAttempt, amendAttempt, completeLesson, addStudyMs, gradeCard } = useStore.getState()
  const stepStart = useRef(Date.now())
  const items = round.items
  const done = pos >= items.length
  const next = () => {
    stepStart.current = Date.now()
    setPos((p) => p + 1)
  }

  const record = (q: Q, result: Result | 'skipped') => setResults((r) => ({ ...r, [q.id]: { q, result } }))
  const onSubmit = (q: Q) => (a: AttemptInput) => {
    record(q, a.correct)
    recordAttempt(a)
  }
  const onAmend = (q: Q) => (p: { correct?: Result; override?: boolean; note?: string }) => {
    if (p.correct !== undefined) record(q, p.correct)
    amendAttempt(q.id, p)
  }

  const quizCount = items.filter((i) => i.kind === 'quiz').length
  useEffect(() => {
    if (!done || round.n !== 0) return
    const all = Object.values(results)
    completeLesson(lesson.id, quizCount ? all.filter((r) => r.result === true).length / quizCount : 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const idx = subject.lessons.findIndex((l) => l.id === lesson.id)
  const nextLesson = subject.lessons[idx + 1]

  if (done)
    return (
      <Summary
        subject={subject}
        lesson={lesson}
        results={items
          .filter((i): i is Q => i.kind === 'quiz')
          .map((q) => results[q.id] ?? { q, result: 'skipped' as const })}
        ms={Date.now() - started.current}
        nextLessonId={nextLesson?.id}
        onRetry={(missed) => {
          setRound({ items: missed, n: round.n + 1 })
          setPos(0)
          setResults({})
          started.current = Date.now()
        }}
      />
    )

  const item = items[pos]
  return (
    <article style={{ ['--accent' as string]: subject.color }}>
      <div className="lhead">
        <p className="small">
          <Link to={`/s/${subject.id}`}>← {subject.title}</Link>
        </p>
        <h1 className="ltitle">{lesson.title}</h1>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={items.length}
          aria-valuenow={pos}
          aria-label="Lesson progress"
        >
          <div style={{ width: `${(pos / items.length) * 100}%` }} />
        </div>
      </div>
      {item.kind === 'text' ? (
        <>
          <Rich md={item.md} />
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              addStudyMs(Date.now() - stepStart.current)
              next()
            }}
          >
            Continue
          </button>
        </>
      ) : item.kind === 'quiz' ? (
        <QuestionCard
          key={`${round.n}:${item.id}`}
          q={item}
          seed={seed + round.n}
          confidenceOn={confidenceOn}
          onSubmit={onSubmit(item)}
          onAmend={onAmend(item)}
          onNext={next}
          onSkip={() => {
            record(item, 'skipped')
            next()
          }}
          nextLabel={pos === items.length - 1 ? 'Finish' : 'Continue'}
        />
      ) : (
        <CardsStep key={pos} cards={item.cards} onGrade={gradeCard} onDone={next} />
      )}
    </article>
  )
}

function CardsStep({
  onGrade,
  cards,
  onDone,
}: {
  cards: { id: string; front: string; back: string }[]
  onDone: () => void
  onGrade: (id: string, g: 1 | 2 | 3 | 4) => void
}) {
  const [i, setI] = useState(0)
  return (
    <section aria-label="Flashcards">
      <h2>
        Flashcards ({Math.min(i + 1, cards.length)}/{cards.length})
      </h2>
      <FlashCard
        key={i}
        card={cards[i]}
        onGrade={(g) => {
          onGrade(cards[i].id, g)
          if (i + 1 >= cards.length) onDone()
          else setI(i + 1)
        }}
      />
    </section>
  )
}

function Summary({
  subject,
  lesson,
  results,
  ms,
  nextLessonId,
  onRetry,
}: {
  subject: Subject
  lesson: Lesson
  results: QResult[]
  ms: number
  nextLessonId?: string
  onRetry: (missed: Q[]) => void
}) {
  const answered = results.filter((r) => r.result !== 'skipped')
  const correct = results.filter((r) => r.result === true).length
  const missed = results.filter((r) => r.result !== true)
  const tags = new Map<string, { ok: number; n: number }>()
  for (const r of answered)
    for (const t of r.q.tags.length ? r.q.tags : ['untagged']) {
      const e = tags.get(t) ?? { ok: 0, n: 0 }
      e.n++
      if (r.result === true) e.ok++
      tags.set(t, e)
    }
  const mins = Math.max(1, Math.round(ms / 60000))
  return (
    <article style={{ ['--accent' as string]: subject.color }}>
      <h1>Lesson complete: {lesson.title}</h1>
      <div className="summary-grid">
        <div className="card stat">
          <b>
            {correct}/{results.length}
          </b>
          correct
        </div>
        <div className="card stat">
          <b>{mins} min</b>time
        </div>
        <div className="card stat">
          <b>{results.length - answered.length}</b>skipped
        </div>
      </div>
      {tags.size > 0 && (
        <>
          <h2>Accuracy by tag</h2>
          <ul>
            {[...tags].map(([t, e]) => (
              <li key={t}>
                {t}: {e.ok}/{e.n}
              </li>
            ))}
          </ul>
        </>
      )}
      {missed.length > 0 && (
        <>
          <h2>Missed questions</h2>
          {missed.map((r) => (
            <div key={r.q.id} className="card" style={{ marginBottom: '.6rem' }}>
              <Rich md={r.q.prompt} />
              <p className="small muted">
                {r.result === 'skipped' ? 'Skipped' : r.result === 'partial' ? 'Partly correct' : 'Incorrect'}
              </p>
              <Rich md={r.q.type === 'explain' ? r.q.model_answer : r.q.explanation} />
            </div>
          ))}
        </>
      )}
      <div className="row">
        {missed.length > 0 && (
          <button type="button" className="btn" onClick={() => onRetry(missed.map((m) => m.q))}>
            Retry missed ({missed.length})
          </button>
        )}
        {nextLessonId ? (
          <Link className="btn primary" to={`/l/${nextLessonId}`}>
            Next lesson
          </Link>
        ) : (
          <Link className="btn primary" to={`/s/${subject.id}`}>
            Back to {subject.title}
          </Link>
        )}
      </div>
    </article>
  )
}
