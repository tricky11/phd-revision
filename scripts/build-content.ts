import fs from 'node:fs'
import path from 'node:path'
import { buildContent, ValidationError } from './content-lib'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'src', 'generated')

type Obj = Record<string, any>

try {
  const content = buildContent(path.join(root, 'content'))
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })

  const index: Obj = { schema_version: 1, subjects: [] }
  const ids: string[] = []
  for (const s of content.subjects as Obj[]) {
    const { lessons, ...meta } = s
    fs.writeFileSync(path.join(out, `content-${s.id}.json`), JSON.stringify(s))
    index.subjects.push({
      ...meta,
      lessons: lessons.map((l: Obj) => {
        const lm = { ...l }
        delete lm.items
        lm.q_ids = l.items.filter((it: Obj) => it.kind === 'quiz').map((it: Obj) => it.id)
        lm.c_ids = l.items.flatMap((it: Obj) => (it.kind === 'cards' ? it.cards.map((c: Obj) => c.id) : []))
        return lm
      }),
    })
    for (const l of lessons as Obj[]) {
      ids.push(l.id)
      for (const it of l.items) {
        if (it.kind === 'quiz') ids.push(it.id)
        if (it.kind === 'cards') for (const c of it.cards) ids.push(c.id)
      }
    }
  }
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index))

  // Id snapshot check: progress is keyed by these ids, so a vanished id orphans progress.
  const snapPath = path.join(root, 'content-ids.snapshot.json')
  if (fs.existsSync(snapPath)) {
    const prev: string[] = JSON.parse(fs.readFileSync(snapPath, 'utf-8'))
    const now = new Set(ids)
    const gone = prev.filter((i) => !now.has(i))
    if (gone.length) {
      console.warn(
        '\n!!! WARNING: ' +
          gone.length +
          ' content id(s) disappeared; saved progress for them will be orphaned:',
      )
      console.warn('    ' + gone.slice(0, 30).join(', ') + (gone.length > 30 ? ', ...' : ''))
      console.warn('    If intentional, delete content-ids.snapshot.json and rebuild.\n')
    }
  }
  const merged = fs.existsSync(snapPath)
    ? Array.from(new Set([...JSON.parse(fs.readFileSync(snapPath, 'utf-8')), ...ids]))
    : ids
  if (!fs.existsSync(snapPath) || merged.length !== JSON.parse(fs.readFileSync(snapPath, 'utf-8')).length)
    fs.writeFileSync(snapPath, JSON.stringify(merged.sort(), null, 1) + '\n')
  console.log(`content OK: ${content.subjects.length} subjects, ${ids.length} ids`)
} catch (e) {
  if (e instanceof ValidationError) {
    console.error(e.message)
    process.exit(1)
  }
  throw e
}
