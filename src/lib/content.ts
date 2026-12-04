import type { ContentIndex, Subject } from '../types'

const loaders = import.meta.glob('../generated/content-*.json', { import: 'default' }) as Record<
  string,
  () => Promise<Subject>
>
const indexLoader = import.meta.glob('../generated/index.json', { import: 'default' }) as Record<
  string,
  () => Promise<ContentIndex>
>

let indexP: Promise<ContentIndex> | null = null
const subjectP = new Map<string, Promise<Subject>>()

/** Small lesson-metadata index for the dashboard. Failed loads are not cached so Retry works. */
export function loadIndex(): Promise<ContentIndex> {
  if (!indexP) {
    const fn = Object.values(indexLoader)[0]
    indexP = fn().catch((e) => {
      indexP = null
      throw e
    })
  }
  return indexP
}

export function loadSubject(id: string): Promise<Subject> {
  let p = subjectP.get(id)
  if (!p) {
    const fn = loaders[`../generated/content-${id}.json`]
    if (!fn) return Promise.reject(new Error(`Unknown subject: ${id}`))
    p = fn().catch((e) => {
      subjectP.delete(id)
      throw e
    })
    subjectP.set(id, p)
  }
  return p
}

export async function loadAllSubjects(): Promise<Subject[]> {
  const idx = await loadIndex()
  return Promise.all(idx.subjects.map((s) => loadSubject(s.id)))
}

export async function loadLesson(lessonId: string) {
  const idx = await loadIndex()
  const meta = idx.subjects.flatMap((s) => s.lessons).find((l) => l.id === lessonId)
  if (!meta) throw new Error(`Unknown lesson: ${lessonId}`)
  const subject = await loadSubject(meta.subject)
  const lesson = subject.lessons.find((l) => l.id === lessonId)!
  return { subject, lesson }
}
