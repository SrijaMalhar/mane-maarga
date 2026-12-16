import { expect, test } from '@playwright/test'
import { enter, STAFF_PAGES, watchErrors } from './helpers'

const KANNADA = /[ಀ-೿]/

test('every staff page opens without errors, in English with no Kannada', async ({ page }) => {
  const errors = watchErrors(page)
  await enter(page, 'everything')
  for (const p of STAFF_PAGES) {
    await page.goto(`/#/${p}`)
    await expect(page.locator('main h1, main h2').first()).toBeVisible()
    await page.waitForTimeout(300)
    const text = await page.locator('main').innerText()
    expect(text.match(KANNADA) ? `${p}: ${text.split('\n').find(l => KANNADA.test(l))}` : null).toBeNull()
  }
  expect(errors).toEqual([])
})

test('in Kannada, pages read in Kannada with Kannada numerals', async ({ page }) => {
  await enter(page, 'everything')
  await page.getByRole('button', { name: 'ಕನ್ನಡ' }).first().click()
  for (const p of ['overview', 'case/1', 'finance', 'construction?case=1']) {
    await page.goto(`/#/${p}`)
    await expect(page.locator('main h1, main h2').first()).toHaveText(KANNADA)
    await page.waitForTimeout(300)
    // Money and counts are written in Kannada numerals. IDs and official codes (KA-PMAYG-2024-25, DIGIPIN) keep theirs.
    const stray = (await page.locator('main').innerText()).split('\n').filter(l => /₹\s?[0-9]/.test(l))
    expect(stray, p).toEqual([])
  }
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  test('no page is wider than the screen', async ({ page }) => {
    await enter(page, 'everything')
    for (const p of [...STAFF_PAGES, 'log']) {
      await page.goto(`/#/${p}`)
      await page.waitForTimeout(400)
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(over, p).toBeLessThanOrEqual(1)
    }
  })
})
