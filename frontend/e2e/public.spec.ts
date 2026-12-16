import { expect, test } from '@playwright/test'
import { enter, watchErrors } from './helpers'

test('the public log verifies its signature and a proof in the browser, and rejects a forged amount', async ({ page }) => {
  const errors = watchErrors(page)
  await enter(page, 'everything')
  await page.goto('/#/log')
  await expect(page.getByText(/Signature valid/)).toBeVisible()
  await page.getByRole('button', { name: 'Verify' }).first().click()
  await expect(page.locator('.plog-verdict.ok')).toContainText('In the signed tree')
  await page.getByRole('button', { name: /Try a forged entry/ }).click()
  await expect(page.locator('.plog-verdict.bad')).toContainText('Rejected')
  expect(errors).toEqual([])
})

test('linked cases shows the two sample patterns, each link explained', async ({ page }) => {
  await enter(page, 'everything')
  await page.goto('/#/linked')
  await expect(page.locator('main')).toContainText(/same plot|within/i)
  await expect(page.locator('main')).toContainText(/km\/h/)
})

test('the README’s one-click links open their screens in the demo', async ({ page }) => {
  for (const [link, heading] of [
    ['/?demo#/case/1?tab=consent', /Lakshmamma/],
    ['/?demo#/verification?case=2', /Verification desk/],
    ['/?demo#/log', /The public record/],
    ['/?demo#/linked', /Linked cases/],
  ] as const) {
    await page.goto(link)
    await expect(page.locator('h1').first()).toHaveText(heading)
  }
})
