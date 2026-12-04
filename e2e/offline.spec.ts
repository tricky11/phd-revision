import { expect, test } from '@playwright/test'

test.use({ serviceWorkers: 'allow' })

test('works offline after first load', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // wait until the worker controls the page / precache is complete
  await page
    .waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 })
    .catch(async () => {
      await page.reload()
    })
  await page.waitForTimeout(1500)
  await context.setOffline(true)
  await page.goto('/#/l/prob-01')
  await page.reload()
  await expect(page.getByRole('heading', { name: /Axioms, conditioning/ })).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('region', { name: 'Question' })).toBeVisible()
})
