import { describe, expect, it } from 'vitest'
import {
  emptyState,
  exportJson,
  loadState,
  mergeStates,
  parseImport,
  saveState,
  STORAGE_KEY,
} from '../src/lib/storage'
import { newState } from '../src/lib/srs'

function fakeStorage() {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }
}

describe('storage', () => {
  it('round trips state', () => {
    const s = emptyState()
    s.items['a'] = { ...newState(), box: 3, seen: 2, ts: 5 }
    s.attempts.push({ questionId: 'a', ts: 5, correct: true, hinted: false, ms: 10 })
    const st = fakeStorage()
    expect(saveState(s, st)).toBe(true)
    expect(st.m.has(STORAGE_KEY)).toBe(true)
    const back = loadState(st)
    expect(back.ok).toBe(true)
    expect(back.state).toEqual(s)
  })
  it('falls back to empty in-memory state when storage is blocked or corrupt', () => {
    expect(loadState(null).ok).toBe(false)
    expect(saveState(emptyState(), null)).toBe(false)
    const throwing = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('quota')
      },
    }
    expect(loadState(throwing).ok).toBe(false)
    expect(saveState(emptyState(), throwing)).toBe(false)
    const corrupt = { getItem: () => '{nope' }
    expect(loadState(corrupt)).toMatchObject({ ok: false })
  })
  it('migrates partial data with defaults', () => {
    const st = { getItem: () => JSON.stringify({ schema: 1, attempts: [] }) }
    const { state } = loadState(st)
    expect(state.settings.confidenceOn).toBe(true)
    expect(state.items).toEqual({})
  })
})

describe('import', () => {
  it('validates files', () => {
    expect(parseImport('xx').ok).toBe(false)
    expect(parseImport('{"a":1}').ok).toBe(false)
    expect(parseImport('{"schema":99,"attempts":[],"items":{}}').ok).toBe(false)
    expect(parseImport('{"schema":1,"attempts":[{"x":1}],"items":{}}').ok).toBe(false)
    const good = parseImport(exportJson(emptyState()))
    expect(good.ok).toBe(true)
  })
  it('merges with last-write-wins and unions attempts', () => {
    const a = emptyState()
    const b = emptyState()
    a.items['q'] = { ...newState(), box: 2, ts: 10 }
    b.items['q'] = { ...newState(), box: 4, ts: 20 }
    a.items['only-a'] = { ...newState(), box: 1, ts: 1 }
    b.items['only-b'] = { ...newState(), box: 1, ts: 1 }
    a.attempts.push({ questionId: 'q', ts: 1, correct: true, hinted: false, ms: 1 })
    b.attempts.push(
      { questionId: 'q', ts: 1, correct: true, hinted: false, ms: 1 },
      { questionId: 'q', ts: 2, correct: false, hinted: false, ms: 1 },
    )
    a.studyLog['2026-12-05'] = 100
    b.studyLog['2026-12-05'] = 50
    const m = mergeStates(a, b)
    expect(m.items['q'].box).toBe(4)
    expect(Object.keys(m.items).sort()).toEqual(['only-a', 'only-b', 'q'])
    expect(m.attempts).toHaveLength(2)
    expect(m.studyLog['2026-12-05']).toBe(100)
    // older import does not overwrite newer local
    const m2 = mergeStates(b, a)
    expect(m2.items['q'].box).toBe(4)
  })
})
