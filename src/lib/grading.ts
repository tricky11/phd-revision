import type { Explain, Fill, Match, Mcq, Numeric, Order, Q, Tf } from '../types'
import { normalizeFill, parseNumber, shuffled } from './normalize'

export type Result = true | false | 'partial'

export type Response =
  | { type: 'mcq'; selected: number | null }
  | { type: 'multi'; selected: number[] }
  | { type: 'tf'; value: boolean | null }
  | { type: 'fill'; values: Record<string, string> }
  | { type: 'numeric'; text: string }
  | { type: 'explain'; ticked: number[]; notes?: string }
  | { type: 'order'; order: string[] }
  | { type: 'match'; chosen: Record<string, string> }

export interface Grade {
  result: Result
  /** Human feedback lines (which selections were wrong, accepted answers, ...). */
  feedback: string[]
  /** Per-blank / per-pair correctness for rendering marks. */
  detail?: Record<string, boolean>
}

export function gradeMcq(q: Mcq, selected: number | null): Grade {
  const ok = selected !== null && !!q.options[selected]?.correct
  return { result: ok, feedback: [] }
}

export function gradeMulti(q: Mcq, selected: number[]): Grade {
  const sel = new Set(selected)
  const wrong: string[] = []
  const missed: string[] = []
  q.options.forEach((o, i) => {
    if (sel.has(i) && !o.correct) wrong.push(o.text)
    if (!sel.has(i) && o.correct) missed.push(o.text)
  })
  const feedback: string[] = []
  if (wrong.length) feedback.push(`Should not have selected: ${wrong.join('; ')}`)
  if (missed.length) feedback.push(`Missed: ${missed.join('; ')}`)
  return { result: !wrong.length && !missed.length, feedback }
}

export function gradeTf(q: Tf, value: boolean | null): Grade {
  return { result: value !== null && value === q.answer, feedback: [] }
}

export function gradeFill(q: Fill, values: Record<string, string>): Grade {
  const detail: Record<string, boolean> = {}
  for (const [id, accepted] of Object.entries(q.blanks)) {
    const got = normalizeFill(values[id] ?? '')
    detail[id] = got !== '' && accepted.some((a) => normalizeFill(a) === got)
  }
  const ok = Object.values(detail).every(Boolean)
  return {
    result: ok,
    detail,
    feedback: ok ? [] : Object.entries(q.blanks).map(([id, a]) => `${id}: ${a.join(' or ')}`),
  }
}

export function gradeNumeric(q: Numeric, text: string): Grade {
  const x = parseNumber(text)
  const ok = Number.isFinite(x) && Math.abs(x - q.answer) <= q.tolerance + 1e-12
  return { result: ok, feedback: ok ? [] : [`Answer: ${q.answer}${q.tolerance ? ` (±${q.tolerance})` : ''}`] }
}

/** Self-graded: 0 ticked = incorrect, some = partial, all = correct. */
export function gradeExplain(q: Explain, ticked: number[]): Grade {
  const n = new Set(ticked.filter((i) => i >= 0 && i < q.rubric.length)).size
  return { result: n === 0 ? false : n === q.rubric.length ? true : 'partial', feedback: [] }
}

export function gradeOrder(q: Order, order: string[]): Grade {
  const ok = order.length === q.items.length && order.every((s, i) => s === q.items[i])
  return { result: ok, feedback: [] }
}

export function gradeMatch(q: Match, chosen: Record<string, string>): Grade {
  const detail: Record<string, boolean> = {}
  for (const p of q.pairs) detail[p.left] = chosen[p.left] === p.right
  return { result: Object.values(detail).every(Boolean), detail, feedback: [] }
}

export function grade(q: Q, r: Response): Grade {
  switch (q.type) {
    case 'mcq':
      return gradeMcq(q, (r as { selected: number | null }).selected)
    case 'multi':
      return gradeMulti(q, (r as { selected: number[] }).selected)
    case 'tf':
      return gradeTf(q, (r as { value: boolean | null }).value)
    case 'fill':
      return gradeFill(q, (r as { values: Record<string, string> }).values)
    case 'numeric':
      return gradeNumeric(q, (r as { text: string }).text)
    case 'explain':
      return gradeExplain(q, (r as { ticked: number[] }).ticked)
    case 'order':
      return gradeOrder(q, (r as { order: string[] }).order)
    case 'match':
      return gradeMatch(q, (r as { chosen: Record<string, string> }).chosen)
  }
}

/** Option display order for mcq/multi: shuffled per seed unless any option starts with "All of"/"None of". */
export function optionOrder(q: Mcq, seed: string): number[] {
  const idx = q.options.map((_, i) => i)
  if (q.options.some((o) => /^(all|none) of/i.test(o.text.trim()))) return idx
  return shuffled(idx, `${seed}|${q.id}`)
}

/** Shuffled start order for `order` questions; guaranteed to differ from the answer when possible. */
export function orderStart(q: Order, seed: string): string[] {
  let s = shuffled(q.items, `${seed}|${q.id}`)
  for (let k = 1; s.every((x, i) => x === q.items[i]) && q.items.length > 1 && k < 10; k++)
    s = shuffled(q.items, `${seed}|${q.id}|${k}`)
  return s
}

export function matchRights(q: Match, seed: string): string[] {
  return shuffled(
    q.pairs.map((p) => p.right),
    `${seed}|${q.id}`,
  )
}

export const isCorrect = (r: Result) => r === true
