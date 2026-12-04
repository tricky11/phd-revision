// TypeScript port of tools/build_content.py (the executable specification).
import fs from 'node:fs'
import path from 'node:path'
import { parse as parseYaml } from 'yaml'

const KEY = /^(type|q|opt\*?|ans|tol|blank|exp|hint|diff|tag|model|rubric|item|pair|front|back):[ ]?(.*)$/
const FENCE = /^```(quiz|cards)\s*$/
const TYPES = new Set(['mcq', 'multi', 'tf', 'fill', 'numeric', 'explain', 'order', 'match'])

export class ValidationError extends Error {
  constructor(public errors: string[]) {
    super(`VALIDATION ERRORS (${errors.length}):\n${errors.join('\n')}`)
  }
}

type Json = Record<string, unknown>
type KV = [string, string]

/** Python str.strip() equivalent for the whitespace that matters here. */
const strip = (s: string) => s.replace(/^\s+|\s+$/g, '')

function parseKv(lines: string[], baseLine: number): { kv: KV[]; lineOf: number[] } {
  const out: { k: string; v: string; line: number }[] = []
  lines.forEach((ln, idx) => {
    const m = KEY.exec(ln)
    if (m) out.push({ k: m[1], v: m[2], line: baseLine + idx })
    else if (out.length) out[out.length - 1].v += '\n' + ln
    else if (ln.trim()) throw new Error(`text before first key: ${JSON.stringify(ln)}`)
  })
  return { kv: out.map((o) => [o.k, strip(o.v)] as KV), lineOf: out.map((o) => o.line) }
}

function pyFloat(v: string): number {
  const t = strip(v)
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) throw new Error(`bad number ${v}`)
  return parseFloat(t)
}

function pyInt(v: string): number {
  const t = strip(v)
  if (!/^[+-]?\d+$/.test(t)) throw new Error(`bad integer ${v}`)
  return parseInt(t, 10)
}

function buildQuiz(
  kv: KV[],
  lineOf: number[],
  qid: string,
  file: string,
  report: (w: string, m: string) => void,
  blockLine: number,
): Json {
  const where = `${file}:${blockLine}`
  const err = (m: string) => report(where, m)
  const q: Json = { id: qid, type: null, prompt: '', explanation: '', difficulty: 2, tags: [] as string[] }
  const opts: { text: string; correct: boolean }[] = []
  const blanks: Record<string, string[]> = {}
  const rubric: string[] = []
  const items: string[] = []
  const pairs: { left: string; right: string }[] = []
  let answerRaw: string | undefined

  kv.forEach(([k, v], i) => {
    const at = `${file}:${lineOf[i]}`
    try {
      if (k === 'type') q.type = v
      else if (k === 'q') q.prompt = v
      else if (k === 'opt') opts.push({ text: v, correct: false })
      else if (k === 'opt*') opts.push({ text: v, correct: true })
      else if (k === 'ans') answerRaw = v
      else if (k === 'tol') q.tolerance = pyFloat(v)
      else if (k === 'blank') {
        const parts = v.split('|').map(strip)
        blanks[parts[0]] = parts.slice(1).filter(Boolean)
      } else if (k === 'exp') q.explanation = v
      else if (k === 'hint') q.hint = v
      else if (k === 'diff') q.difficulty = pyInt(v)
      else if (k === 'tag') (q.tags as string[]).push(...v.split(',').map(strip).filter(Boolean))
      else if (k === 'model') q.model_answer = v
      else if (k === 'rubric') rubric.push(v)
      else if (k === 'item') items.push(v)
      else if (k === 'pair') {
        if (!v.includes('=>')) report(at, "pair needs '=>'")
        else {
          const idx = v.indexOf('=>')
          pairs.push({ left: strip(v.slice(0, idx)), right: strip(v.slice(idx + 2)) })
        }
      }
    } catch (e) {
      report(at, `${k}: ${(e as Error).message}`)
    }
  })

  const t = q.type as string | null
  if (!t || !TYPES.has(t)) {
    err(`bad type ${JSON.stringify(t)}`)
    return q
  }
  if (!q.prompt) err('missing q')
  if (t === 'mcq' || t === 'multi') {
    q.options = opts
    const nc = opts.filter((o) => o.correct).length
    if (opts.length < 3) err('need >=3 options')
    if (t === 'mcq' && nc !== 1) err('mcq needs exactly one opt*')
    if (t === 'multi' && nc < 2) err('multi needs >=2 opt*')
    if (!q.explanation) err('missing exp')
  } else if (t === 'tf') {
    const a = (answerRaw ?? '').toLowerCase()
    if (a !== 'true' && a !== 'false') err('tf ans must be true/false')
    q.answer = a === 'true'
    if (!q.explanation) err('missing exp')
  } else if (t === 'fill') {
    q.blanks = blanks
    const ph = new Set([...String(q.prompt).matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))
    const bk = new Set(Object.keys(blanks))
    const same = ph.size === bk.size && [...ph].every((x) => bk.has(x))
    if (!ph.size || !same)
      err(`fill placeholders ${JSON.stringify([...ph].sort())} vs blanks ${JSON.stringify([...bk].sort())}`)
    if (Object.values(blanks).some((v) => !v.length)) err('blank without answers')
  } else if (t === 'numeric') {
    try {
      if (answerRaw === undefined) throw new Error('missing')
      q.answer = pyFloat(answerRaw)
    } catch {
      err('numeric needs ans')
    }
    if (q.tolerance === undefined) q.tolerance = 0
  } else if (t === 'explain') {
    q.rubric = rubric
    if (!q.model_answer || !rubric.length) err('explain needs model + rubric')
  } else if (t === 'order') {
    q.items = items
    if (items.length < 3) err('order needs >=3 items')
  } else if (t === 'match') {
    q.pairs = pairs
    if (pairs.length < 3) err('match needs >=3 pairs')
  }
  return q
}

export interface LessonResult {
  meta: Json
}

export function parseLesson(file: string, raw: string, report: (w: string, m: string) => void): Json | null {
  raw = raw.replace(/\r\n?/g, '\n')
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw)
  if (!m) {
    report(file, 'no front matter')
    return null
  }
  let meta: Json
  try {
    meta = (parseYaml(m[1]) ?? {}) as Json
  } catch (e) {
    report(file, `bad front matter YAML: ${(e as Error).message}`)
    return null
  }
  for (const k of ['id', 'subject', 'order', 'title', 'minutes', 'summary'])
    if (!(k in meta)) report(file, `front matter missing ${k}`)

  const headerLines = m[1].split('\n').length + 2 // '---', yaml, '---'
  const lines = m[2].split('\n')
  const items: Json[] = []
  const buf: string[] = []
  let i = 0
  let nq = 0
  let nc = 0
  const flush = () => {
    const txt = strip(buf.join('\n'))
    if (txt) items.push({ kind: 'text', md: txt })
    buf.length = 0
  }
  while (i < lines.length) {
    const fm = FENCE.exec(lines[i])
    if (!fm) {
      buf.push(lines[i])
      i++
      continue
    }
    flush()
    let j = i + 1
    while (j < lines.length && strip(lines[j]) !== '```') j++
    const fenceLine = headerLines + i + 1
    if (j >= lines.length) {
      report(file, `unclosed fence at line ${fenceLine}`)
      break
    }
    const block = lines.slice(i + 1, j)
    const where = `${file}:${fenceLine}`
    try {
      const { kv, lineOf } = parseKv(block, fenceLine + 1)
      if (fm[1] === 'quiz') {
        nq++
        items.push({ kind: 'quiz', ...buildQuiz(kv, lineOf, `${meta.id}-q${nq}`, file, report, fenceLine) })
      } else {
        const cards: Json[] = []
        let cur: Json | null = null
        kv.forEach(([k, v], idx) => {
          if (k === 'front') {
            if (cur) cards.push(cur)
            cur = { front: v }
          } else if (k === 'back') {
            if (!cur) cur = {}
            cur.back = v
          } else report(`${file}:${lineOf[idx]}`, `bad key in cards: ${k}`)
        })
        if (cur) cards.push(cur)
        for (const c of cards) {
          nc++
          c.id = `${meta.id}-c${nc}`
          if (!('back' in c)) report(where, 'card without back')
        }
        items.push({ kind: 'cards', cards })
      }
    } catch (e) {
      report(where, (e as Error).message)
    }
    i = j + 1
  }
  flush()
  meta.items = items
  meta.n_questions = nq
  meta.n_cards = nc
  return meta
}

function listMarkdown(dir: string): string[] {
  const out: string[] = []
  for (const sub of fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort())
    for (const f of fs
      .readdirSync(path.join(dir, sub))
      .filter((f) => f.endsWith('.md'))
      .sort())
      out.push(path.join(dir, sub, f))
  return out
}

/** Validate every lesson and return the full content object (same shape as reference content.json). */
export function buildContent(contentDir: string): { schema_version: 1; subjects: Json[] } {
  const errors: string[] = []
  const report = (w: string, m: string) => errors.push(`${w}: ${m}`)
  const bySubject = new Map<string, Json[]>()
  for (const p of listMarkdown(contentDir)) {
    const rel = path.relative(contentDir, p).split(path.sep).join('/')
    const les = parseLesson(rel, fs.readFileSync(p, 'utf-8'), report)
    if (les) {
      const s = String(les.subject)
      if (!bySubject.has(s)) bySubject.set(s, [])
      bySubject.get(s)!.push(les)
    }
  }
  const ids = new Set<string>()
  for (const ls of bySubject.values()) {
    ls.sort((a, b) => Number(a.order) - Number(b.order))
    for (const l of ls) {
      if (ids.has(String(l.id))) report(String(l.id), 'duplicate lesson id')
      ids.add(String(l.id))
    }
  }
  if (errors.length) throw new ValidationError(errors)
  const meta = JSON.parse(fs.readFileSync(path.join(contentDir, 'subjects.json'), 'utf-8')) as Json[]
  const subjects: Json[] = []
  for (const m of meta) {
    if (!bySubject.has(String(m.id))) report('subjects.json', `no lessons for ${m.id}`)
    else subjects.push({ ...m, lessons: bySubject.get(String(m.id)) })
  }
  for (const s of bySubject.keys())
    if (!meta.some((m) => m.id === s)) report('subjects.json', `lessons reference unknown subject ${s}`)
  if (errors.length) throw new ValidationError(errors)
  return { schema_version: 1, subjects }
}
