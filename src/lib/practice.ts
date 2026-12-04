import type { Q, QType } from '../types'
import { shuffled } from './normalize'
import type { ItemState } from './srs'
import type { Attempt } from './storage'

export interface PracticeFilters {
  subject: string // '' = all
  lesson: string
  tag: string
  difficulty: 0 | 1 | 2 | 3 // 0 = any
  type: QType | ''
  mode: 'weakest' | 'random' | 'unseen'
  length: 10 | 20 | 0 // 0 = unlimited
}

export interface PoolQ {
  q: Q
  lessonId: string
  subjectId: string
  order: number // stable global order for tie-breaking
}

export function weakness(id: string, st: ItemState | undefined, attempts: Attempt[]): number {
  const confidentMisses = attempts.filter(
    (a) => a.questionId === id && a.correct !== true && a.confidence === 3,
  ).length
  return 1 - (st?.box ?? 0) / 5 + (st?.danger ? 2 : 0) + 0.5 * confidentMisses
}

export function buildPractice(
  pool: PoolQ[],
  f: PracticeFilters,
  items: Record<string, ItemState | undefined>,
  attempts: Attempt[],
  seed: string,
): Q[] {
  let list = pool.filter(
    (p) =>
      (!f.subject || p.subjectId === f.subject) &&
      (!f.lesson || p.lessonId === f.lesson) &&
      (!f.tag || p.q.tags.includes(f.tag)) &&
      (!f.difficulty || p.q.difficulty === f.difficulty) &&
      (!f.type || p.q.type === f.type),
  )
  if (f.mode === 'unseen') list = list.filter((p) => !items[p.q.id]?.seen)
  let out: PoolQ[]
  if (f.mode === 'weakest') {
    out = list
      .map((p) => ({ p, w: weakness(p.q.id, items[p.q.id], attempts) }))
      .sort((a, b) => b.w - a.w || a.p.order - b.p.order)
      .map((x) => x.p)
  } else if (f.mode === 'random') out = shuffled(list, seed)
  else out = list.slice().sort((a, b) => a.order - b.order)
  const sliced = f.length ? out.slice(0, f.length) : out
  return sliced.map((p) => p.q)
}
