import { describe, expect, it } from 'vitest'
import { buildPractice, type PoolQ, type PracticeFilters } from '../src/lib/practice'
import { newState } from '../src/lib/srs'
import type { Q } from '../src/types'

const mk = (id: string, o: Partial<Q> = {}): Q =>
  ({
    kind: 'quiz',
    id,
    type: 'tf',
    prompt: id,
    explanation: 'e',
    difficulty: 2,
    tags: ['t'],
    answer: true,
    ...o,
  }) as Q
const pool: PoolQ[] = [
  { q: mk('a', { difficulty: 1 }), lessonId: 'L1', subjectId: 'S1', order: 0 },
  { q: mk('b', { tags: ['u'] }), lessonId: 'L1', subjectId: 'S1', order: 1 },
  { q: mk('c', { type: 'numeric' } as Partial<Q>), lessonId: 'L2', subjectId: 'S2', order: 2 },
]
const f: PracticeFilters = {
  subject: '',
  lesson: '',
  tag: '',
  difficulty: 0,
  type: '',
  mode: 'random',
  length: 0,
}

describe('buildPractice', () => {
  it('filters by subject, tag, difficulty, type', () => {
    const ids = (x: Partial<PracticeFilters>) =>
      buildPractice(pool, { ...f, ...x }, {}, [], 's')
        .map((q) => q.id)
        .sort()
    expect(ids({ subject: 'S2' })).toEqual(['c'])
    expect(ids({ tag: 'u' })).toEqual(['b'])
    expect(ids({ difficulty: 1 })).toEqual(['a'])
    expect(ids({ type: 'numeric' })).toEqual(['c'])
    expect(ids({ lesson: 'L1' })).toEqual(['a', 'b'])
  })
  it('only unseen excludes attempted items', () => {
    const items = { a: { ...newState(), seen: 1, box: 2 } }
    expect(buildPractice(pool, { ...f, mode: 'unseen' }, items, [], 's').map((q) => q.id)).toEqual(['b', 'c'])
  })
  it('weakest first puts danger and low box first; length limits', () => {
    const items = {
      a: { ...newState(), seen: 1, box: 5 },
      b: { ...newState(), seen: 1, box: 1, danger: true },
      c: { ...newState(), seen: 1, box: 3 },
    }
    const out = buildPractice(pool, { ...f, mode: 'weakest', length: 2 as unknown as 10 }, items, [], 's')
    expect(out.map((q) => q.id)).toEqual(['b', 'c'])
  })
})
