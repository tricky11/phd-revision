import { beforeEach, describe, expect, it } from 'vitest'
import { useStore } from '../src/store'
import { emptyState } from '../src/lib/storage'

const NOW = Date.parse('2026-12-05T10:00:00Z')
const att = (id: string, correct: boolean | 'partial', confidence?: 1 | 2 | 3) => ({
  questionId: id,
  correct,
  confidence,
  hinted: false,
  ms: 1000,
})

describe('store', () => {
  beforeEach(() => useStore.setState({ ...emptyState() }))

  it('records attempts, updates item state, streak and study log', () => {
    useStore.getState().recordAttempt(att('q1', true, 2), NOW)
    const s = useStore.getState()
    expect(s.attempts).toHaveLength(1)
    expect(s.items['q1'].box).toBe(1)
    expect(s.streak.current).toBe(1)
    expect(Object.values(s.studyLog)[0]).toBe(1000)
  })

  it('danger flag set on confident wrong and cleared by two correct', () => {
    const st = useStore.getState()
    st.recordAttempt(att('q1', false, 3), NOW)
    expect(useStore.getState().items['q1'].danger).toBe(true)
    st.recordAttempt(att('q1', true, 2), NOW + 1)
    st.recordAttempt(att('q1', true, 2), NOW + 2)
    expect(useStore.getState().items['q1'].danger).toBe(false)
  })

  it('override recomputes item as if correct', () => {
    const st = useStore.getState()
    st.recordAttempt(att('q1', false, 2), NOW)
    expect(useStore.getState().items['q1'].box).toBe(1)
    st.amendAttempt('q1', { correct: true, override: true }, NOW + 5)
    const s = useStore.getState()
    expect(s.items['q1'].lastResult).toBe(true)
    expect(s.attempts[0].override).toBe(true)
    expect(s.attempts[0].correct).toBe(true)
  })

  it('streak continues on consecutive days', () => {
    const st = useStore.getState()
    st.recordAttempt(att('a', true), NOW)
    st.recordAttempt(att('b', true), NOW + 86_400_000)
    expect(useStore.getState().streak.current).toBe(2)
    st.recordAttempt(att('c', true), NOW + 5 * 86_400_000)
    expect(useStore.getState().streak.current).toBe(1)
  })
})
