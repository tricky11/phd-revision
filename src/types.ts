export type QType = 'mcq' | 'multi' | 'tf' | 'fill' | 'numeric' | 'explain' | 'order' | 'match'
export interface BaseQ {
  kind: 'quiz'
  id: string
  type: QType
  prompt: string
  explanation: string
  difficulty: 1 | 2 | 3
  tags: string[]
  hint?: string
}
export interface Mcq extends BaseQ {
  type: 'mcq' | 'multi'
  options: { text: string; correct: boolean }[]
}
export interface Tf extends BaseQ {
  type: 'tf'
  answer: boolean
}
export interface Fill extends BaseQ {
  type: 'fill'
  blanks: Record<string, string[]>
}
export interface Numeric extends BaseQ {
  type: 'numeric'
  answer: number
  tolerance: number
}
export interface Explain extends BaseQ {
  type: 'explain'
  model_answer: string
  rubric: string[]
}
export interface Order extends BaseQ {
  type: 'order'
  items: string[]
}
export interface Match extends BaseQ {
  type: 'match'
  pairs: { left: string; right: string }[]
}
export type Q = Mcq | Tf | Fill | Numeric | Explain | Order | Match
export interface Card {
  id: string
  front: string
  back: string
}
export type Item = { kind: 'text'; md: string } | Q | { kind: 'cards'; cards: Card[] }
export interface LessonMeta {
  id: string
  subject: string
  order: number
  title: string
  minutes: number
  summary: string
  n_questions: number
  n_cards: number
}
export interface IndexLesson extends LessonMeta {
  q_ids: string[]
  c_ids: string[]
}
export interface Lesson extends LessonMeta {
  items: Item[]
}
export interface SubjectMeta {
  id: string
  title: string
  pool: string
  color: string
  description: string
}
export interface Subject extends SubjectMeta {
  lessons: Lesson[]
}
export interface IndexSubject extends SubjectMeta {
  lessons: IndexLesson[]
}
export interface ContentIndex {
  schema_version: number
  subjects: IndexSubject[]
}
