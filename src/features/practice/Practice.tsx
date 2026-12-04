import { useMemo, useState } from 'react'
import { loadAll } from '../../lib/content'
import { useAsync } from '../../lib/useAsync'
import { AsyncView } from '../../components/Async'
import { SessionRunner } from '../SessionRunner'
import { buildPractice, type PoolQ, type PracticeFilters } from '../../lib/practice'
import { useStore } from '../../store'
import type { Q } from '../../types'

const TYPES = ['mcq', 'multi', 'tf', 'fill', 'numeric', 'explain', 'order', 'match'] as const

export default function Practice() {
  const [state, retry] = useAsync('all', loadAll)
  const [session, setSession] = useState<Q[] | null>(null)
  return (
    <>
      <h1>Practice</h1>
      <AsyncView state={state} retry={retry}>
        {(all) =>
          session ? (
            <SessionRunner questions={session} onExit={() => setSession(null)} exitLabel="Back to practice" />
          ) : (
            <Builder all={all} onStart={setSession} />
          )
        }
      </AsyncView>
    </>
  )
}

function Builder({ all, onStart }: { all: Awaited<ReturnType<typeof loadAll>>; onStart: (q: Q[]) => void }) {
  const items = useStore((s) => s.items)
  const attempts = useStore((s) => s.attempts)
  const [f, setF] = useState<PracticeFilters>({
    subject: '',
    lesson: '',
    tag: '',
    difficulty: 0,
    type: '',
    mode: 'weakest',
    length: 10,
  })
  const pool: PoolQ[] = useMemo(() => {
    let order = 0
    return [...all.questions.values()].map((r) => ({
      q: r.q,
      lessonId: r.lesson.id,
      subjectId: r.subject.id,
      order: order++,
    }))
  }, [all])
  const lessons = all.subjects.filter((s) => !f.subject || s.id === f.subject).flatMap((s) => s.lessons)
  const tags = useMemo(() => [...new Set(pool.flatMap((p) => p.q.tags))].sort(), [pool])
  const preview = buildPractice(pool, { ...f, length: 0 }, items, attempts, 'x')
  const set = <K extends keyof PracticeFilters>(k: K, v: PracticeFilters[K]) =>
    setF((cur) => ({ ...cur, [k]: v, ...(k === 'subject' ? { lesson: '' } : {}) }))
  return (
    <div className="form wide">
      <label>
        Subject
        <select value={f.subject} onChange={(e) => set('subject', e.target.value)}>
          <option value="">All subjects</option>
          {all.subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Lesson
        <select value={f.lesson} onChange={(e) => set('lesson', e.target.value)}>
          <option value="">All lessons</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.order}. {l.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tag
        <select value={f.tag} onChange={(e) => set('tag', e.target.value)}>
          <option value="">Any tag</option>
          {tags.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Difficulty
        <select
          value={f.difficulty}
          onChange={(e) => set('difficulty', Number(e.target.value) as PracticeFilters['difficulty'])}
        >
          <option value={0}>Any</option>
          <option value={1}>Easy</option>
          <option value={2}>Medium</option>
          <option value={3}>Hard</option>
        </select>
      </label>
      <label>
        Question type
        <select value={f.type} onChange={(e) => set('type', e.target.value as PracticeFilters['type'])}>
          <option value="">Any type</option>
          {TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Mode
        <select value={f.mode} onChange={(e) => set('mode', e.target.value as PracticeFilters['mode'])}>
          <option value="weakest">Weakest first</option>
          <option value="random">Random mix</option>
          <option value="unseen">Only unseen</option>
        </select>
      </label>
      <label>
        Session length
        <select
          value={f.length}
          onChange={(e) => set('length', Number(e.target.value) as PracticeFilters['length'])}
        >
          <option value={10}>10 questions</option>
          <option value={20}>20 questions</option>
          <option value={0}>Unlimited (all matching)</option>
        </select>
      </label>
      <p className="muted" role="status">
        {preview.length} matching question{preview.length === 1 ? '' : 's'}
      </p>
      <button
        type="button"
        className="btn primary"
        disabled={!preview.length}
        onClick={() => onStart(buildPractice(pool, f, items, attempts, `p:${Date.now()}`))}
      >
        Start practice
      </button>
    </div>
  )
}
