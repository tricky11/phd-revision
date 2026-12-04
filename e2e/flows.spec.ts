import { expect, test } from '@playwright/test'
import { answerCurrent, lessonItems, seedSettings, state, type Q } from './helpers'

test('1. complete prob-01, see summary, progress survives reload', async ({ page }) => {
  const items = lessonItems('probability', 'prob-01')
  const quizzes = items.filter((i) => i.kind === 'quiz') as Q[]
  await page.goto('/#/l/prob-01')
  for (const it of items) {
    if (it.kind === 'text') await page.getByRole('button', { name: 'Continue' }).click()
    else if (it.kind === 'quiz') {
      await expect(page.getByRole('region', { name: 'Question' })).toBeVisible()
      await answerCurrent(page, it as Q, { correct: true })
      await page.getByRole('button', { name: /Continue|Finish/ }).click()
    } else {
      // cards mini-session: flip and grade every card
      for (let k = 0; k < (it as unknown as { cards: unknown[] }).cards.length; k++) {
        await page.locator('.flash .face').click()
        await page.getByRole('button', { name: /^Good/ }).click()
      }
    }
  }
  await expect(page.getByRole('heading', { name: /Lesson complete/ })).toBeVisible()
  await expect(page.getByText(/\d+\/\d+/).first()).toBeVisible()
  await expect(page.getByText(`/${quizzes.length}`).first()).toBeVisible()

  await page.waitForTimeout(500) // debounced write
  await page.reload()
  await page.goto('/#/s/probability')
  await expect(page.getByText(`${quizzes.length}/${quizzes.length} questions answered`).first()).toBeVisible()
  const s = await state(page)
  expect(s.attempts.length).toBeGreaterThanOrEqual(quizzes.length)
  expect(s.lessons['prob-01'].completedAt).toBeTruthy()
})

test('2. confident wrong answer becomes danger, then clears after two correct', async ({ page }) => {
  await seedSettings(page, {
    interviewDate: new Date(Date.now() + 5 * 3600_000).toISOString(),
    confidenceOn: true,
    theme: 'system',
    fontSize: 1,
    interviewSeconds: 90,
  })
  const tf = (lessonItems('probability', 'prob-01') as Q[]).find((i) => i.type === 'tf')!
  await page.goto('/#/practice')
  await page.getByLabel('Lesson').selectOption('prob-01')
  await page.getByLabel('Question type').selectOption('tf')
  await page.getByRole('button', { name: 'Start practice' }).click()
  await answerCurrent(page, tf, { correct: false, confidence: 'Certain' })
  await expect(page.getByRole('status').filter({ hasText: 'Not quite' })).toBeVisible()
  await page.getByRole('button', { name: /Continue|Finish/ }).click()

  await page.goto('/#/mistakes')
  await expect(page.getByText('DANGER').first()).toBeVisible()

  // Cram mode (interview < 10 h away): the seen item is due.
  await page.goto('/#/review')
  await expect(page.getByText(/\d+ due/)).toBeVisible()
  for (let round = 0; round < 2; round++) {
    await page.getByRole('button', { name: /Start review/ }).click()
    // Review queue may hold several tf-lesson items only if seen; ours is the only one.
    await answerCurrent(page, tf, { correct: true, confidence: 'Fairly sure' })
    await expect(page.getByRole('status').filter({ hasText: /Correct/ })).toBeVisible()
    await page.getByRole('button', { name: /Continue|Finish/ }).click()
    await page.getByRole('button', { name: 'Back to review' }).click()
  }
  await page.waitForTimeout(500)
  const s = await state(page)
  expect(s.items[tf.id].danger).toBe(false)
  await page.goto('/#/mistakes')
  await expect(page.getByText('DANGER')).toHaveCount(0)
})

test('3. interview mode: timer, reveal, rubric ticks, score recorded', async ({ page }) => {
  await page.goto('/#/interview')
  await page.getByLabel('Subject').selectOption('probability')
  await page.getByRole('button', { name: /^Start/ }).click()
  await page.getByRole('button', { name: 'Start timer' }).click()
  await page.waitForTimeout(1300)
  await expect(page.getByRole('timer')).not.toHaveText('1:30')
  await page.getByRole('button', { name: 'Reveal' }).click()
  const boxes = page.locator('.rubric input')
  const n = await boxes.count()
  await boxes.first().check()
  await expect(page.getByText(new RegExp(`Score: 1/${n}`))).toBeVisible()
  await page.getByRole('button', { name: 'Save score' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.waitForTimeout(500)
  const s = await state(page)
  const last = s.attempts[s.attempts.length - 1]
  expect(last.response.type).toBe('explain')
  expect(last.correct).toBe(n === 1 ? true : 'partial')
})
