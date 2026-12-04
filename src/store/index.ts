import { create } from 'zustand'
import type { AttemptInput } from '../components/quiz/QuestionCard'
import type { Result } from '../lib/grading'
import { applyAttempt, applyCardGrade, newState, type CardGradeN, type ItemState } from '../lib/srs'
import {
  emptyState,
  loadState,
  mergeStates,
  saveState,
  type Attempt,
  type Persisted,
  type Settings,
} from '../lib/storage'

const MAX_STEP_MS = 5 * 60_000

export const dayKey = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export interface Store extends Persisted {
  storageOk: boolean
  recordAttempt: (a: AttemptInput, now?: number) => void
  amendAttempt: (
    questionId: string,
    patch: { correct?: Result; override?: boolean; note?: string },
    now?: number,
  ) => void
  gradeCard: (cardId: string, g: CardGradeN, now?: number) => void
  completeLesson: (lessonId: string, score: number, now?: number) => void
  addStudyMs: (ms: number, now?: number) => void
  markUnderstood: (questionId: string, now?: number) => void
  updateSettings: (patch: Partial<Settings>, now?: number) => void
  importMerge: (data: Persisted) => void
  resetAll: () => void
}

const interviewMs = (s: Persisted) => {
  const t = Date.parse(s.settings.interviewDate)
  return Number.isFinite(t) ? t : Date.parse('2026-12-11T09:00:00+05:30')
}

function touchStreak(s: Persisted, now: number): Persisted['streak'] {
  const today = dayKey(now)
  if (s.streak.lastDay === today) return s.streak
  const y = dayKey(now - 86_400_000)
  const current = s.streak.lastDay === y ? s.streak.current + 1 : 1
  return { current, best: Math.max(s.streak.best, current), lastDay: today }
}

/** State of an item before its most recent attempt, so a fill override can recompute it. */
const prevItems = new Map<string, ItemState | undefined>()

const initial = loadState()

export const useStore = create<Store>()((set) => ({
  ...initial.state,
  storageOk: initial.ok,

  recordAttempt: (a, now = Date.now()) =>
    set((s) => {
      prevItems.set(a.questionId, s.items[a.questionId])
      const item = applyAttempt(
        s.items[a.questionId],
        { result: a.correct, confidence: a.confidence, hinted: a.hinted },
        now,
        interviewMs(s),
      )
      const attempt: Attempt = { ...a, ts: now }
      const day = dayKey(now)
      return {
        attempts: [...s.attempts, attempt],
        items: { ...s.items, [a.questionId]: item },
        streak: touchStreak(s, now),
        studyLog: { ...s.studyLog, [day]: (s.studyLog[day] ?? 0) + Math.min(a.ms, MAX_STEP_MS) },
      }
    }),

  amendAttempt: (qid, patch, now = Date.now()) =>
    set((s) => {
      const idx = s.attempts.map((t) => t.questionId).lastIndexOf(qid)
      if (idx < 0) return {}
      const attempts = s.attempts.slice()
      let items = s.items
      let notes = s.notes
      const cur = attempts[idx]
      if (patch.correct !== undefined && patch.correct !== cur.correct) {
        attempts[idx] = { ...cur, correct: patch.correct, override: patch.override ?? cur.override }
        // Recompute the item as if the attempt had always had the new result (false negatives never hurt).
        const base = prevItems.has(qid) ? prevItems.get(qid) : undefined
        const item = applyAttempt(
          base,
          { result: patch.correct, confidence: cur.confidence, hinted: cur.hinted },
          cur.ts,
          interviewMs(s),
        )
        items = { ...s.items, [qid]: { ...item, ts: now } }
      }
      if (patch.note !== undefined) notes = { ...s.notes, [qid]: { text: patch.note, ts: now } }
      return { attempts, items, notes }
    }),

  gradeCard: (cardId, g, now = Date.now()) =>
    set((s) => {
      const day = dayKey(now)
      return {
        items: { ...s.items, [cardId]: applyCardGrade(s.items[cardId], g, now, interviewMs(s)) },
        streak: touchStreak(s, now),
        studyLog: { ...s.studyLog, [day]: (s.studyLog[day] ?? 0) + 8000 },
      }
    }),

  completeLesson: (lessonId, score, now = Date.now()) =>
    set((s) => ({ lessons: { ...s.lessons, [lessonId]: { completedAt: now, lastScore: score, ts: now } } })),

  addStudyMs: (ms, now = Date.now()) =>
    set((s) => {
      const day = dayKey(now)
      return {
        studyLog: { ...s.studyLog, [day]: (s.studyLog[day] ?? 0) + Math.min(Math.max(ms, 0), MAX_STEP_MS) },
        streak: touchStreak(s, now),
      }
    }),

  markUnderstood: (qid, now = Date.now()) =>
    set((s) => ({
      items: { ...s.items, [qid]: { ...(s.items[qid] ?? newState()), understood: true, ts: now } },
    })),

  updateSettings: (patch, now = Date.now()) =>
    set((s) => ({ settings: { ...s.settings, ...patch, ts: now } })),

  importMerge: (data) => set((s) => mergeStates(pick(s), data)),

  resetAll: () => set({ ...emptyState() }),
}))

function pick(s: Store): Persisted {
  return {
    schema: s.schema,
    settings: s.settings,
    attempts: s.attempts,
    items: s.items,
    lessons: s.lessons,
    notes: s.notes,
    streak: s.streak,
    studyLog: s.studyLog,
  }
}

export const snapshot = () => pick(useStore.getState())

// ---- Debounced persistence --------------------------------------------------------------------

let timer: ReturnType<typeof setTimeout> | undefined
function flush() {
  if (timer) clearTimeout(timer)
  timer = undefined
  const ok = saveState(snapshot())
  if (ok !== useStore.getState().storageOk) useStore.setState({ storageOk: ok })
}
if (typeof window !== 'undefined') {
  useStore.subscribe((state, prev) => {
    // Only persisted slices trigger writes.
    if (
      state.attempts === prev.attempts &&
      state.items === prev.items &&
      state.lessons === prev.lessons &&
      state.notes === prev.notes &&
      state.streak === prev.streak &&
      state.studyLog === prev.studyLog &&
      state.settings === prev.settings
    )
      return
    if (timer) clearTimeout(timer)
    timer = setTimeout(flush, 300)
  })
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush())
}
export { flush as flushStorage }

export function interviewTime(): number {
  return interviewMs(useStore.getState())
}
