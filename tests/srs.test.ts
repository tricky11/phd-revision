import { describe, expect, it } from 'vitest'
import {
  applyAttempt,
  applyCardGrade,
  buildQueue,
  dueAt,
  interleave,
  intervalHours,
  isDue,
  mastery,
  newState,
  type ItemState,
} from '../src/lib/srs'

const H = 3_600_000
const NOW = Date.UTC(2026, 11, 5, 0, 0, 0)
const farInterview = NOW + 1000 * H

describe('intervalHours scaling', () => {
  it('uses base intervals when plenty of time remains', () => {
    expect(intervalHours(2, 1000)).toBe(8)
    expect(intervalHours(5, 1000)).toBe(96)
    expect(intervalHours(0, 1000)).toBe(0)
  })
  it('uses T/2 when T is shorter than the base interval', () => {
    // 40h left -> T = 30; box 4 base 44 > 30 -> 15
    expect(intervalHours(4, 40)).toBe(15)
    // 20h left -> T = 10; box 3 base 20 -> 5; box 2 base 8 stays 8
    expect(intervalHours(3, 20)).toBe(5)
    expect(intervalHours(2, 20)).toBe(8)
  })
  it('cram mode when T <= 0: always due', () => {
    expect(intervalHours(3, 10)).toBe(0)
    expect(intervalHours(5, 2)).toBe(0)
    expect(intervalHours(5, -5)).toBe(0)
    const s = applyAttempt(undefined, { result: true }, NOW, NOW + 5 * H)
    expect(s.due).toBe(NOW)
    expect(isDue(s, NOW)).toBe(true)
  })
  it('dueAt stores now + interval', () => {
    expect(dueAt(2, NOW, farInterview)).toBe(NOW + 8 * H)
  })
})

describe('box transitions', () => {
  it('correct moves up, capped at 5', () => {
    let s: ItemState | undefined
    for (let i = 0; i < 7; i++) s = applyAttempt(s, { result: true, confidence: 2 }, NOW, farInterview)
    expect(s!.box).toBe(5)
  })
  it('correct guess (confidence 1) leaves the box unchanged', () => {
    const s = applyAttempt({ ...newState(), box: 3 }, { result: true, confidence: 1 }, NOW, farInterview)
    expect(s.box).toBe(3)
    expect(s.seen).toBe(1)
  })
  it('hinted correct earns half credit', () => {
    const s = applyAttempt({ ...newState(), box: 2 }, { result: true, hinted: true }, NOW, farInterview)
    expect(s.box).toBe(2.5)
  })
  it('incorrect resets to box 1; partial goes down one but not below 1', () => {
    expect(applyAttempt({ ...newState(), box: 4 }, { result: false }, NOW, farInterview).box).toBe(1)
    expect(applyAttempt({ ...newState(), box: 4 }, { result: 'partial' }, NOW, farInterview).box).toBe(3)
    expect(applyAttempt({ ...newState(), box: 1 }, { result: 'partial' }, NOW, farInterview).box).toBe(1)
  })
  it('card grades: Again->1, Hard same, Good +1, Easy +2', () => {
    const s = { ...newState(), box: 3 }
    expect(applyCardGrade(s, 1, NOW, farInterview).box).toBe(1)
    expect(applyCardGrade(s, 2, NOW, farInterview).box).toBe(3)
    expect(applyCardGrade(s, 3, NOW, farInterview).box).toBe(4)
    expect(applyCardGrade(s, 4, NOW, farInterview).box).toBe(5)
    expect(applyCardGrade({ ...s, box: 5 }, 4, NOW, farInterview).box).toBe(5)
  })
})

describe('danger flag', () => {
  it('set by an incorrect answer with confidence 3, kept until two correct in a row', () => {
    let s = applyAttempt(undefined, { result: false, confidence: 3 }, NOW, farInterview)
    expect(s.danger).toBe(true)
    s = applyAttempt(s, { result: true, confidence: 2 }, NOW, farInterview)
    expect(s.danger).toBe(true)
    s = applyAttempt(s, { result: true, confidence: 2 }, NOW, farInterview)
    expect(s.danger).toBe(false)
  })
  it('a wrong answer in between resets the streak', () => {
    let s = applyAttempt(undefined, { result: false, confidence: 3 }, NOW, farInterview)
    s = applyAttempt(s, { result: true }, NOW, farInterview)
    s = applyAttempt(s, { result: false, confidence: 1 }, NOW, farInterview)
    s = applyAttempt(s, { result: true }, NOW, farInterview)
    expect(s.danger).toBe(true)
  })
  it('low-confidence wrong answers are not danger', () => {
    expect(applyAttempt(undefined, { result: false, confidence: 2 }, NOW, farInterview).danger).toBe(false)
  })
})

describe('mastery', () => {
  it('averages box/5 with unseen as 0', () => {
    const st = { a: { ...newState(), box: 5 }, b: { ...newState(), box: 1 } }
    expect(mastery(['a', 'b', 'c', 'd'], st)).toBeCloseTo((1 + 0.2) / 4)
    expect(mastery([], st)).toBe(0)
  })
})

describe('queue', () => {
  const e = (id: string, lessonId: string, tags: string[] = []) => ({ id, lessonId, tags })
  it('puts danger first, then most overdue, and only includes due items', () => {
    const states: Record<string, ItemState> = {
      a: { ...newState(), seen: 1, box: 2, due: NOW - 1 * H },
      b: { ...newState(), seen: 1, box: 2, due: NOW - 30 * H },
      c: { ...newState(), seen: 1, box: 1, due: NOW - 2 * H, danger: true },
      d: { ...newState(), seen: 1, box: 2, due: NOW + 5 * H },
      u: newState(),
    }
    const q = buildQueue([e('a', 'L1'), e('b', 'L2'), e('c', 'L3'), e('d', 'L4'), e('u', 'L5')], states, NOW)
    expect(q.map((x) => x.id)).toEqual(['c', 'b', 'a'])
  })
  it('ties break by weakest tag', () => {
    const states: Record<string, ItemState> = {
      a: { ...newState(), seen: 1, due: NOW - H },
      b: { ...newState(), seen: 1, due: NOW - H },
    }
    const q = buildQueue([e('a', 'L1', ['strong']), e('b', 'L2', ['weak'])], states, NOW, {
      strong: 0.9,
      weak: 0.1,
    })
    expect(q.map((x) => x.id)).toEqual(['b', 'a'])
  })
  it('interleave never runs more than 3 from one lesson when avoidable', () => {
    const list = [...'abcde'].map((c) => e(c, 'L1')).concat([e('x', 'L2'), e('y', 'L2')])
    const out = interleave(list, 3)
    let run = 1
    let max = 1
    for (let i = 1; i < out.length; i++) {
      run = out[i].lessonId === out[i - 1].lessonId ? run + 1 : 1
      max = Math.max(max, run)
    }
    expect(max).toBeLessThanOrEqual(3)
    expect(out).toHaveLength(7)
  })
})
