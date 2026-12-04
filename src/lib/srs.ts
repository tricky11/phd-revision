// Leitner scheduling scaled to the time left before the interview. Pure: `now` is always injected.
import type { Result } from './grading'

export const BASE_HOURS = [0, 0.25, 8, 20, 44, 96] as const
export const MAX_BOX = 5
export const SAFETY_MARGIN_HOURS = 10
const HOUR = 3_600_000

export interface ItemState {
  /** 0 = unseen, 1..5; fractional values come from half-credit (hinted) answers. */
  box: number
  due: number
  lastResult: Result | null
  streak: number
  danger: boolean
  /** Number of attempts ever recorded (0 = unseen). */
  seen: number
  /** Mistakes notebook: user marked it as understood. */
  understood?: boolean
  /** Last update time, used for last-write-wins merges. */
  ts: number
}

export const newState = (): ItemState => ({
  box: 0,
  due: 0,
  lastResult: null,
  streak: 0,
  danger: false,
  seen: 0,
  ts: 0,
})

export function hoursUntil(interviewMs: number, now: number): number {
  return (interviewMs - now) / HOUR
}

/** Interval in hours for a box, scaled to time left. 0 means "always due" (cram mode). */
export function intervalHours(box: number, hoursToInterview: number): number {
  const T = hoursToInterview - SAFETY_MARGIN_HOURS
  if (T <= 0) return 0
  const base = BASE_HOURS[Math.min(MAX_BOX, Math.max(0, Math.floor(box)))]
  return T < base ? T / 2 : base
}

export function dueAt(box: number, now: number, interviewMs: number): number {
  return now + intervalHours(box, hoursUntil(interviewMs, now)) * HOUR
}

export type Outcome = { result: Result; confidence?: 1 | 2 | 3; hinted?: boolean }

/** Apply a quiz attempt. Correct with confidence 1 (a guess) leaves the box unchanged; hinted correct earns half a box. */
export function applyAttempt(
  s: ItemState | undefined,
  o: Outcome,
  now: number,
  interviewMs: number,
): ItemState {
  const cur = s ?? newState()
  let box = cur.box
  let streak = cur.streak
  let danger = cur.danger
  if (o.result === true) {
    const step = o.confidence === 1 ? 0 : o.hinted ? 0.5 : 1
    box = Math.min(MAX_BOX, box + step)
    streak += 1
    if (danger && streak >= 2) danger = false
  } else if (o.result === 'partial') {
    box = Math.max(box - 1, 1)
    streak = 0
  } else {
    box = 1
    streak = 0
    if (o.confidence === 3) danger = true
  }
  return {
    ...cur,
    box,
    streak,
    danger,
    lastResult: o.result,
    seen: cur.seen + 1,
    understood: o.result === true ? cur.understood : false,
    due: dueAt(box, now, interviewMs),
    ts: now,
  }
}

export type CardGradeN = 1 | 2 | 3 | 4 // Again, Hard, Good, Easy

export function applyCardGrade(
  s: ItemState | undefined,
  g: CardGradeN,
  now: number,
  interviewMs: number,
): ItemState {
  const cur = s ?? newState()
  const box = g === 1 ? 1 : g === 2 ? Math.max(cur.box, 1) : Math.min(MAX_BOX, cur.box + (g === 3 ? 1 : 2))
  return {
    ...cur,
    box,
    streak: g === 1 ? 0 : cur.streak + 1,
    lastResult: g === 1 ? false : true,
    seen: cur.seen + 1,
    due: dueAt(box, now, interviewMs),
    ts: now,
  }
}

export const isDue = (s: ItemState | undefined, now: number) => !!s && s.seen > 0 && s.due <= now

/** Mean of box/5 over ids; unseen items count 0. */
export function mastery(ids: string[], states: Record<string, ItemState | undefined>): number {
  if (!ids.length) return 0
  let sum = 0
  for (const id of ids) sum += (states[id]?.box ?? 0) / MAX_BOX
  return sum / ids.length
}

// ---- Queue construction -------------------------------------------------------------------

export interface QueueEntry {
  id: string
  lessonId: string
  tags: string[]
}

/** Interleave so that no more than `maxRun` consecutive entries share a lesson (when possible). */
export function interleave(entries: QueueEntry[], maxRun = 3): QueueEntry[] {
  const rest = entries.slice()
  const out: QueueEntry[] = []
  while (rest.length) {
    const last = out.slice(-maxRun)
    const blocked =
      last.length === maxRun && last.every((e) => e.lessonId === last[0].lessonId) ? last[0].lessonId : null
    let k = rest.findIndex((e) => e.lessonId !== blocked)
    if (k < 0) k = 0
    out.push(rest.splice(k, 1)[0])
  }
  return out
}

/**
 * Review order: danger items, then overdue by days overdue (largest first), then weakest tags.
 * `tagAccuracy` maps tag -> mastery 0..1; lower is weaker.
 */
export function buildQueue(
  entries: QueueEntry[],
  states: Record<string, ItemState | undefined>,
  now: number,
  tagMastery: Record<string, number> = {},
): QueueEntry[] {
  const due = entries.filter((e) => isDue(states[e.id], now))
  const weak = (e: QueueEntry) => (e.tags.length ? Math.min(...e.tags.map((t) => tagMastery[t] ?? 0)) : 0)
  const overdue = (e: QueueEntry) => now - (states[e.id]?.due ?? now)
  const danger = due.filter((e) => states[e.id]!.danger).sort((a, b) => overdue(b) - overdue(a))
  const others = due
    .filter((e) => !states[e.id]!.danger)
    .sort((a, b) => overdue(b) - overdue(a) || weak(a) - weak(b))
  return [...danger, ...interleave(others)]
}
