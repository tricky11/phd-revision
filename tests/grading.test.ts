import { describe, expect, it } from 'vitest'
import {
  gradeExplain,
  gradeFill,
  gradeMatch,
  gradeMcq,
  gradeMulti,
  gradeNumeric,
  gradeOrder,
  gradeTf,
  optionOrder,
  orderStart,
} from '../src/lib/grading'
import { normalizeFill, parseNumber, shuffled } from '../src/lib/normalize'
import type { Explain, Fill, Match, Mcq, Numeric, Order, Tf } from '../src/types'

const base = {
  kind: 'quiz' as const,
  id: 'x-q1',
  prompt: 'p',
  explanation: 'e',
  difficulty: 2 as const,
  tags: [] as string[],
}

describe('normalizeFill', () => {
  it('treats lambda spellings as equal', () => {
    const a = normalizeFill('1/lambda')
    expect(normalizeFill('1/\\lambda')).toBe(a)
    expect(normalizeFill('1/λ')).toBe(a)
    expect(normalizeFill(' $1 / \\lambda$ ')).toBe(a)
  })
  it('handles squares and products', () => {
    expect(normalizeFill('sigma^2')).toBe(normalizeFill('σ²'))
    expect(normalizeFill('\\sigma^{2}'.replace('{2}', '2'))).toBe(normalizeFill('σ²'))
    expect(normalizeFill('a*b')).toBe(normalizeFill('a·b'))
    expect(normalizeFill('A B')).toBe('ab')
  })
})

describe('parseNumber', () => {
  it('parses decimals, fractions, exponents', () => {
    expect(parseNumber('0.5')).toBe(0.5)
    expect(parseNumber(' 1/6 ')).toBeCloseTo(1 / 6)
    expect(parseNumber('-3/4')).toBe(-0.75)
    expect(parseNumber('1e-3')).toBe(0.001)
    expect(parseNumber('abc')).toBeNaN()
    expect(parseNumber('1/0')).toBeNaN()
    expect(parseNumber('')).toBeNaN()
  })
})

describe('mcq', () => {
  const q: Mcq = {
    ...base,
    type: 'mcq',
    options: [
      { text: 'a', correct: false },
      { text: 'b', correct: true },
      { text: 'c', correct: false },
    ],
  }
  it('grades selection', () => {
    expect(gradeMcq(q, 1).result).toBe(true)
    expect(gradeMcq(q, 0).result).toBe(false)
    expect(gradeMcq(q, null).result).toBe(false)
  })
  it('shuffle is deterministic per seed and skips "All of"', () => {
    expect(optionOrder(q, 's1')).toEqual(optionOrder(q, 's1'))
    expect([...optionOrder(q, 's1')].sort()).toEqual([0, 1, 2])
    const all: Mcq = {
      ...q,
      options: [
        { text: 'x', correct: true },
        { text: 'y', correct: false },
        { text: 'All of the above', correct: false },
      ],
    }
    expect(optionOrder(all, 'any')).toEqual([0, 1, 2])
  })
})

describe('multi', () => {
  const q: Mcq = {
    ...base,
    type: 'multi',
    options: [
      { text: 'a', correct: true },
      { text: 'b', correct: true },
      { text: 'c', correct: false },
    ],
  }
  it('is all-or-nothing with feedback', () => {
    expect(gradeMulti(q, [0, 1]).result).toBe(true)
    const part = gradeMulti(q, [0])
    expect(part.result).toBe(false)
    expect(part.feedback.join()).toContain('Missed: b')
    const extra = gradeMulti(q, [0, 1, 2])
    expect(extra.result).toBe(false)
    expect(extra.feedback.join()).toContain('Should not have selected: c')
  })
})

describe('tf', () => {
  const q: Tf = { ...base, type: 'tf', answer: false }
  it('grades booleans', () => {
    expect(gradeTf(q, false).result).toBe(true)
    expect(gradeTf(q, true).result).toBe(false)
    expect(gradeTf(q, null).result).toBe(false)
  })
})

describe('fill', () => {
  const q: Fill = { ...base, type: 'fill', blanks: { x: ['1/lambda', 'λ^-1'], y: ['P(B)'] } }
  it('accepts any variant after normalisation', () => {
    expect(gradeFill(q, { x: '1/\\lambda', y: 'p(b)' }).result).toBe(true)
    expect(gradeFill(q, { x: '1/λ', y: ' P(B) ' }).result).toBe(true)
  })
  it('fails if any blank wrong, reports detail and accepted answers', () => {
    const g = gradeFill(q, { x: '1/lambda', y: 'P(A)' })
    expect(g.result).toBe(false)
    expect(g.detail).toEqual({ x: true, y: false })
    expect(g.feedback.join()).toContain('P(B)')
  })
  it('empty is wrong', () => {
    expect(gradeFill(q, {}).result).toBe(false)
  })
})

describe('numeric', () => {
  const q: Numeric = { ...base, type: 'numeric', answer: 1 / 6, tolerance: 0.003 }
  it('uses absolute tolerance and fractions', () => {
    expect(gradeNumeric(q, '1/6').result).toBe(true)
    expect(gradeNumeric(q, '0.167').result).toBe(true)
    expect(gradeNumeric(q, '0.17').result).toBe(false)
    expect(gradeNumeric(q, 'nope').result).toBe(false)
  })
  it('zero tolerance is exact', () => {
    expect(gradeNumeric({ ...q, answer: 2, tolerance: 0 }, '2.0').result).toBe(true)
    expect(gradeNumeric({ ...q, answer: 2, tolerance: 0 }, '2.01').result).toBe(false)
  })
})

describe('explain', () => {
  const q: Explain = { ...base, type: 'explain', model_answer: 'm', rubric: ['a', 'b'] }
  it('maps ticks to 0/1/2', () => {
    expect(gradeExplain(q, []).result).toBe(false)
    expect(gradeExplain(q, [1]).result).toBe('partial')
    expect(gradeExplain(q, [0, 1]).result).toBe(true)
  })
})

describe('order', () => {
  const q: Order = { ...base, type: 'order', items: ['a', 'b', 'c'] }
  it('needs exact order', () => {
    expect(gradeOrder(q, ['a', 'b', 'c']).result).toBe(true)
    expect(gradeOrder(q, ['a', 'c', 'b']).result).toBe(false)
  })
  it('start order is shuffled and deterministic', () => {
    const s = orderStart(q, 'seed')
    expect(s).not.toEqual(q.items)
    expect(s).toEqual(orderStart(q, 'seed'))
    expect([...s].sort()).toEqual(['a', 'b', 'c'])
  })
})

describe('match', () => {
  const q: Match = {
    ...base,
    type: 'match',
    pairs: [
      { left: 'a', right: '1' },
      { left: 'b', right: '2' },
      { left: 'c', right: '3' },
    ],
  }
  it('needs all pairs', () => {
    expect(gradeMatch(q, { a: '1', b: '2', c: '3' }).result).toBe(true)
    const g = gradeMatch(q, { a: '1', b: '3', c: '2' })
    expect(g.result).toBe(false)
    expect(g.detail).toEqual({ a: true, b: false, c: false })
  })
})

describe('shuffled', () => {
  it('is a permutation', () => {
    expect(shuffled([1, 2, 3, 4, 5], 'z').sort()).toEqual([1, 2, 3, 4, 5])
  })
})
