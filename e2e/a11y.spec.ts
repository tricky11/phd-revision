import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const [name, url] of [
  ['Home', '/#/'],
  ['Lesson', '/#/l/prob-01'],
  ['Review', '/#/review'],
  ['Subject', '/#/s/algorithms'],
  ['Settings', '/#/settings'],
] as const)
  for (const scheme of ['light', 'dark'] as const)
    test(`axe: ${name} (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto(url)
      await page.waitForSelector('main h1, main h2, main p')
      await page.waitForTimeout(300)
      const r = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(
        bad.map(
          (v) =>
            `${v.id}: ${v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 3)
              .join(' | ')}`,
        ),
      ).toEqual([])
    })

test('no horizontal overflow on key pages', async ({ page }) => {
  for (const url of [
    '/#/',
    '/#/practice',
    '/#/settings',
    '/#/s/ml',
    '/#/l/ml-01',
    '/#/interview',
    '/#/cards',
  ]) {
    await page.goto(url)
    await page.waitForTimeout(250)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(over, url).toBeLessThanOrEqual(1)
  }
})
