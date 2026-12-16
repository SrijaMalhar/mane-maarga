import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { enter } from './helpers'

// WCAG 2 A and AA, checked by axe on the landing page and every main screen, in both languages.
const PAGES = ['overview', 'beneficiaries', 'case/1', 'verification?case=2', 'finance', 'construction?case=1', 'linked', 'log', 'tour', 'recorder']

async function violations(page: Page, where: string) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  return r.violations.map(v => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes[0].target.join(' ')}`)
}

for (const lang of ['English', 'ಕನ್ನಡ'] as const) {
  test(`no WCAG A or AA violations, ${lang === 'English' ? 'in English' : 'in Kannada'}`, async ({ page }) => {
    test.setTimeout(90_000)
    await enter(page, 'everything')
    if (lang === 'ಕನ್ನಡ') await page.getByRole('button', { name: 'ಕನ್ನಡ' }).first().click()
    const found: string[] = []
    for (const p of PAGES) {
      await page.goto(`/#/${p}`)
      await expect(page.locator('main h1, main h2').first()).toBeVisible()
      await page.waitForTimeout(400)
      found.push(...await violations(page, p))
    }
    await page.goto('/')  // the landing page, in the language chosen above
    await page.waitForTimeout(800)
    found.push(...await violations(page, 'landing'))
    expect(found).toEqual([])
  })
}
