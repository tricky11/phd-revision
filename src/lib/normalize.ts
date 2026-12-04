const GREEK: [RegExp, string][] = [
  [/lambda/g, 'λ'],
  [/sigma/g, 'σ'],
  [/theta/g, 'θ'],
  [/alpha/g, 'α'],
  [/beta/g, 'β'],
  [/tau/g, 'τ'],
  [/mu/g, 'μ'],
]

/** Normalise free-text maths for comparing fill-in answers (applied to input and accepted answers alike). */
export function normalizeFill(s: string): string {
  let t = s.trim().toLowerCase()
  t = t.replace(/\s+/g, '')
  t = t.replace(/[$\\{}]/g, '')
  for (const [re, sym] of GREEK) t = t.replace(re, sym)
  t = t.replace(/\^2/g, '²').replace(/\^3/g, '³')
  t = t.replace(/[*×]/g, '·').replace(/cdot/g, '·')
  t = t.replace(/\u00b5/g, 'μ') // micro sign -> mu
  return t
}

/** Parse decimals and simple fractions ("1/6", "-3/4", "0.5", "1e-3"). Returns NaN if invalid. */
export function parseNumber(input: string): number {
  const t = input.trim().replace(/\s+/g, '').replace(/,/g, '')
  const frac = /^([+-]?(?:\d+\.?\d*|\.\d+))\/([+-]?(?:\d+\.?\d*|\.\d+))$/.exec(t)
  if (frac) {
    const d = parseFloat(frac[2])
    return d === 0 ? NaN : parseFloat(frac[1]) / d
  }
  if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return parseFloat(t)
  return NaN
}

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function rng(seed: string): () => number {
  let a = hash(seed)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Deterministic Fisher-Yates shuffle (same seed gives the same order). */
export function shuffled<T>(arr: T[], seed: string): T[] {
  const r = rng(seed)
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
