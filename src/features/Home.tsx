import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadIndex } from '../lib/content'
import { useAsync } from '../lib/useAsync'
import { AsyncView } from '../components/Async'
import { ProgressRing } from '../components/ProgressRing'
import { countDue, minutesToday, nextLesson, subjectMastery } from '../lib/selectors'
import { dayKey, useStore } from '../store'

function useNow(ms = 30_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

function countdown(target: number, now: number) {
  const diff = target - now
  if (diff <= 0) return 'The interview time has arrived. Good luck!'
  const d = Math.floor(diff / 86_400_000)
  const h = Math.floor((diff % 86_400_000) / 3_600_000)
  const m = Math.floor((diff % 3_600_000) / 60_000)
  return `${d} d ${h} h ${m} min`
}

export default function Home() {
  const [state, retry] = useAsync('index', loadIndex)
  const items = useStore((s) => s.items)
  const attempts = useStore((s) => s.attempts)
  const settings = useStore((s) => s.settings)
  const streak = useStore((s) => s.streak)
  const studyLog = useStore((s) => s.studyLog)
  const now = useNow()
  const target = Date.parse(settings.interviewDate)
  return (
    <>
      <section className="card hero" aria-label="Countdown">
        <p className="muted small">Time until the interview</p>
        <p className="count" aria-live="off">
          {Number.isFinite(target) ? countdown(target, now) : 'Set the interview date in Settings'}
        </p>
        <p className="muted small">
          🔥 {streak.current}-day streak · {minutesToday(studyLog, dayKey(now))} min studied today
        </p>
      </section>
      <AsyncView state={state} retry={retry}>
        {(idx) => {
          const lastQ = attempts.length ? attempts[attempts.length - 1].questionId : ''
          const lastSubject =
            idx.subjects.find((s) => s.lessons.some((l) => l.q_ids.includes(lastQ))) ?? idx.subjects[0]
          const cont = nextLesson(lastSubject, items)
          const qIds = idx.subjects.flatMap((s) => s.lessons.flatMap((l) => l.q_ids))
          const due = countDue(qIds, items, now)
          const dueCards = countDue(
            idx.subjects.flatMap((s) => s.lessons.flatMap((l) => l.c_ids)),
            items,
            now,
          )
          return (
            <>
              <Link to={`/l/${cont.id}`} className="btn primary huge">
                {attempts.length ? 'Continue' : 'Start'}: {cont.title}
              </Link>
              <h2>Today’s plan</h2>
              <ul className="plan">
                {idx.subjects.map((s) => {
                  const l = nextLesson(s, items)
                  return (
                    <li key={s.id}>
                      Next in {s.title}:{' '}
                      <Link to={`/l/${l.id}`}>
                        {l.order}. {l.title}
                      </Link>
                    </li>
                  )
                })}
                <li>
                  {due} item{due === 1 ? '' : 's'} due for review
                </li>
                <li>
                  <Link to="/cards">
                    {dueCards} flashcard{dueCards === 1 ? '' : 's'} due
                  </Link>
                </li>
              </ul>
              <h2>Subjects</h2>
              <div className="grid">
                {idx.subjects.map((s) => (
                  <Link
                    key={s.id}
                    to={`/s/${s.id}`}
                    className="card subject-card"
                    style={{ ['--accent' as string]: s.color }}
                  >
                    <ProgressRing value={subjectMastery(s, items)} label={s.title} />
                    <div>
                      <h3>{s.title}</h3>
                      <p className="muted small">{s.description}</p>
                      <p className="muted small">
                        {s.lessons.length} lessons · {s.lessons.reduce((a, l) => a + l.n_questions, 0)}{' '}
                        questions
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )
        }}
      </AsyncView>
    </>
  )
}
