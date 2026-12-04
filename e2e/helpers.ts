import fs from 'node:fs'
import path from 'node:path'
import type { Page } from '@playwright/test'

export interface Q {
  id: string
  type: string
  options?: { text: string; correct: boolean }[]
  answer?: boolean | number
  rubric?: string[]
  blanks?: Record<string, string[]>
  tags: string[]
}

export function lessonItems(subject: string, lessonId: string) {
  const s = JSON.parse(fs.readFileSync(path.resolve('src/generated', `content-${subject}.json`), 'utf-8'))
  return s.subjects
    ? []
    : (s.lessons.find((l: { id: string }) => l.id === lessonId).items as (Q & { kind: string })[])
}

/** Seed localStorage before the app boots (interview within 10 h = cram mode, all seen items due). */
export async function seedSettings(page: Page, patch: Record<string, unknown>) {
  await page.addInitScript((p) => {
    if (!localStorage.getItem('prepapp:v1'))
      localStorage.setItem(
        'prepapp:v1',
        JSON.stringify({
          schema: 1,
          settings: { ...p, ts: 1 },
          attempts: [],
          items: {},
          lessons: {},
          notes: {},
          streak: { current: 0, best: 0, lastDay: '' },
          studyLog: {},
        }),
      )
  }, patch)
}

export const state = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('prepapp:v1') || '{}'))

/** Answer the currently displayed question: tf/mcq/etc generically, optionally with a chosen confidence. */
export async function answerCurrent(
  page: Page,
  q: Q,
  opts: { correct: boolean; confidence?: 'Guess' | 'Fairly sure' | 'Certain' },
) {
  if (opts.confidence && q.type !== 'explain')
    await page.getByRole('radio', { name: opts.confidence }).click()
  switch (q.type) {
    case 'tf':
      await page.getByRole('radio', { name: (q.answer === true) === opts.correct ? 'True' : 'False' }).click()
      break
    case 'mcq': {
      const i = q.options!.findIndex((o) => o.correct === opts.correct)
      const text = q.options![i].text.replace(/\$/g, '')
      // Option labels contain rendered + TeX annotation text; match on a distinctive plain slice.
      const labels = page.locator('label.opt')
      const n = await labels.count()
      for (let k = 0; k < n; k++) {
        const t = ((await labels.nth(k).textContent()) ?? '').replace(/\s+/g, '')
        if (t.includes(text.replace(/\s+/g, '').slice(0, 12))) {
          await labels.nth(k).click()
          break
        }
      }
      break
    }
    case 'multi':
      await page.locator('label.opt input').first().check()
      break
    case 'fill':
      for (const id of Object.keys(q.blanks!))
        await page.getByLabel(`Blank ${id}`).fill(opts.correct ? q.blanks![id][0] : 'zzz')
      break
    case 'numeric':
      await page.getByLabel(/Your answer/).fill(opts.correct ? String(q.answer) : '12345')
      break
    case 'explain':
      await page.getByRole('button', { name: 'Reveal model answer' }).click()
      for (const box of await page.locator('.rubric input').all()) await box.check()
      await page.getByRole('button', { name: 'Done' }).click()
      return
    default:
      break // order / match: just check
  }
  await page.getByRole('button', { name: 'Check' }).click()
}
