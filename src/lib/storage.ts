import type { Response, Result } from './grading'
import type { ItemState } from './srs'

export const STORAGE_KEY = 'prepapp:v1'
export const SCHEMA = 1
export const DEFAULT_INTERVIEW = '2026-12-11T09:00:00+05:30'

export interface Attempt {
  questionId: string
  ts: number
  correct: Result
  confidence?: 1 | 2 | 3
  hinted: boolean
  ms: number
  response?: Response
  override?: boolean
}

export interface Settings {
  interviewDate: string
  theme: 'system' | 'light' | 'dark'
  fontSize: 0 | 1 | 2
  confidenceOn: boolean
  interviewSeconds: number
  ts: number
}

export interface LessonProgress {
  completedAt?: number
  lastScore?: number
  ts: number
}

export interface Persisted {
  schema: number
  settings: Settings
  attempts: Attempt[]
  items: Record<string, ItemState>
  lessons: Record<string, LessonProgress>
  notes: Record<string, { text: string; ts: number }>
  streak: { current: number; best: number; lastDay: string }
  /** day (YYYY-MM-DD, local) -> milliseconds studied */
  studyLog: Record<string, number>
}

export const defaultSettings = (): Settings => ({
  interviewDate: DEFAULT_INTERVIEW,
  theme: 'system',
  fontSize: 1,
  confidenceOn: true,
  interviewSeconds: 90,
  ts: 0,
})

export const emptyState = (): Persisted => ({
  schema: SCHEMA,
  settings: defaultSettings(),
  attempts: [],
  items: {},
  lessons: {},
  notes: {},
  streak: { current: 0, best: 0, lastDay: '' },
  studyLog: {},
})

/** Upgrade older saved shapes to the current schema. Only v1 exists so far. */
export function migrate(raw: unknown): Persisted {
  const base = emptyState()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<Persisted>
  return {
    schema: SCHEMA,
    settings: { ...base.settings, ...(r.settings ?? {}) },
    attempts: Array.isArray(r.attempts) ? r.attempts : [],
    items: r.items && typeof r.items === 'object' ? r.items : {},
    lessons: r.lessons && typeof r.lessons === 'object' ? r.lessons : {},
    notes: r.notes && typeof r.notes === 'object' ? r.notes : {},
    streak: { ...base.streak, ...(r.streak ?? {}) },
    studyLog: r.studyLog && typeof r.studyLog === 'object' ? r.studyLog : {},
  }
}

export function loadState(storage: Pick<Storage, 'getItem'> | null = safeLocal()): {
  state: Persisted
  ok: boolean
} {
  if (!storage) return { state: emptyState(), ok: false }
  try {
    const s = storage.getItem(STORAGE_KEY)
    return { state: s ? migrate(JSON.parse(s)) : emptyState(), ok: true }
  } catch {
    return { state: emptyState(), ok: false }
  }
}

export function saveState(state: Persisted, storage: Pick<Storage, 'setItem'> | null = safeLocal()): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

function safeLocal(): Storage | null {
  try {
    const s = window.localStorage
    const k = '__prepapp_probe__'
    s.setItem(k, '1')
    s.removeItem(k)
    return s
  } catch {
    return null
  }
}

// ---- Export / import ------------------------------------------------------------------------

export function exportJson(state: Persisted): string {
  return JSON.stringify(state, null, 1)
}

export const exportFilename = (d = new Date()) =>
  `prepapp-progress-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`

export type ImportCheck =
  | { ok: true; data: Persisted; counts: { attempts: number; items: number; lessons: number } }
  | { ok: false; error: string }

export function parseImport(text: string): ImportCheck {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' }
  }
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Unexpected file contents.' }
  const r = raw as Record<string, unknown>
  if (typeof r.schema !== 'number')
    return { ok: false, error: 'Missing schema version: not a progress export.' }
  if (r.schema > SCHEMA)
    return { ok: false, error: `Export is from a newer app version (schema ${r.schema}).` }
  if (!Array.isArray(r.attempts) || typeof r.items !== 'object' || r.items === null)
    return { ok: false, error: 'Missing attempts or items: not a progress export.' }
  const bad = (r.attempts as unknown[]).find(
    (a) => !a || typeof (a as Attempt).questionId !== 'string' || typeof (a as Attempt).ts !== 'number',
  )
  if (bad) return { ok: false, error: 'Some attempts are malformed.' }
  const data = migrate(raw)
  return {
    ok: true,
    data,
    counts: {
      attempts: data.attempts.length,
      items: Object.keys(data.items).length,
      lessons: Object.keys(data.lessons).length,
    },
  }
}

/** Merge `b` into `a`: last-write-wins per item/lesson/note/settings using timestamps. Pure. */
export function mergeStates(a: Persisted, b: Persisted): Persisted {
  const lww = <T extends { ts: number }>(x: Record<string, T>, y: Record<string, T>) => {
    const out = { ...x }
    for (const [k, v] of Object.entries(y)) if (!out[k] || v.ts > out[k].ts) out[k] = v
    return out
  }
  const seen = new Set(a.attempts.map((t) => `${t.questionId}@${t.ts}`))
  const attempts = [...a.attempts, ...b.attempts.filter((t) => !seen.has(`${t.questionId}@${t.ts}`))].sort(
    (p, q) => p.ts - q.ts,
  )
  const studyLog = { ...a.studyLog }
  for (const [d, ms] of Object.entries(b.studyLog)) studyLog[d] = Math.max(studyLog[d] ?? 0, ms)
  const streak = b.streak.lastDay > a.streak.lastDay ? b.streak : a.streak
  return {
    schema: SCHEMA,
    settings: b.settings.ts > a.settings.ts ? b.settings : a.settings,
    attempts,
    items: lww(a.items, b.items),
    lessons: lww(a.lessons, b.lessons),
    notes: lww(a.notes, b.notes),
    streak: { ...streak, best: Math.max(a.streak.best, b.streak.best, streak.current) },
    studyLog,
  }
}
