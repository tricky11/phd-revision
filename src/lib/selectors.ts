import type { IndexLesson, IndexSubject } from '../types'
import { isDue, mastery, type ItemState } from './srs'
import type { Attempt, Persisted } from './storage'

type States = Record<string, ItemState | undefined>

export interface LessonStats {
  attempted: number
  total: number
  mastery: number
  complete: boolean
}

export function lessonStats(l: IndexLesson, items: States): LessonStats {
  const attempted = l.q_ids.filter((id) => (items[id]?.seen ?? 0) > 0).length
  return {
    attempted,
    total: l.q_ids.length,
    mastery: mastery([...l.q_ids, ...l.c_ids], items),
    complete: l.q_ids.length > 0 && attempted === l.q_ids.length,
  }
}

export function subjectMastery(s: IndexSubject, items: States): number {
  return mastery(
    s.lessons.flatMap((l) => [...l.q_ids, ...l.c_ids]),
    items,
  )
}

/** First lesson in order not yet complete; falls back to the first lesson. */
export function nextLesson(s: IndexSubject, items: States): IndexLesson {
  return s.lessons.find((l) => !lessonStats(l, items).complete) ?? s.lessons[0]
}

export function countDue(ids: string[], items: States, now: number): number {
  return ids.reduce((n, id) => n + (isDue(items[id], now) ? 1 : 0), 0)
}

export function latestAttempts(attempts: Attempt[]): Map<string, Attempt> {
  const m = new Map<string, Attempt>()
  for (const a of attempts) m.set(a.questionId, a)
  return m
}

export interface Mistake {
  id: string
  danger: boolean
  last: Attempt
}

/** Questions whose latest attempt was wrong, partial or a lucky guess, not yet marked understood. Danger first. */
export function mistakes(p: Pick<Persisted, 'attempts' | 'items'>): Mistake[] {
  const out: Mistake[] = []
  for (const [id, last] of latestAttempts(p.attempts)) {
    const st = p.items[id]
    if (st?.understood) continue
    const bad = last.correct !== true || last.confidence === 1
    if (bad || st?.danger) out.push({ id, danger: !!st?.danger, last })
  }
  return out.sort((a, b) => Number(b.danger) - Number(a.danger) || b.last.ts - a.last.ts)
}

export function minutesToday(studyLog: Record<string, number>, dayKeyNow: string): number {
  return Math.round((studyLog[dayKeyNow] ?? 0) / 60000)
}
