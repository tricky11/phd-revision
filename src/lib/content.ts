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

export interface QRef {
  q: import('../types').Q
  lesson: import('../types').Lesson
  subject: Subject
}

export interface AllContent {
  subjects: Subject[]
  questions: Map<string, QRef>
  cards: Map<string, { card: import('../types').Card; lesson: import('../types').Lesson; subject: Subject }>
}

let allP: Promise<AllContent> | null = null
/** Every subject loaded and indexed by question/card id (for mistakes, review, practice, stats). */
export function loadAll(): Promise<AllContent> {
  if (!allP) {
    allP = loadAllSubjects().then((subjects) => {
      const questions: AllContent['questions'] = new Map()
      const cards: AllContent['cards'] = new Map()
      for (const subject of subjects)
        for (const lesson of subject.lessons)
          for (const it of lesson.items) {
            if (it.kind === 'quiz') questions.set(it.id, { q: it, lesson, subject })
            else if (it.kind === 'cards')
              for (const card of it.cards) cards.set(card.id, { card, lesson, subject })
          }
      return { subjects, questions, cards }
    })
    allP.catch(() => (allP = null))
  }
  return allP
}
