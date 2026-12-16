import { expect, test } from '@playwright/test'
import { enter, watchErrors } from './helpers'

// Each role on the explore page promises one task. These walk each one to its end.

test('field officer lands on Saroja’s four stages', async ({ page }) => {
  const errors = watchErrors(page)
  await enter(page, 'Field officer')
  await expect(page).toHaveURL(/#\/construction\?case=7/)
  for (const stage of ['Plinth', 'Walls to lintel', 'Roof', 'Finishing and keys']) await expect(page.getByRole('heading', { name: stage })).toBeVisible()
  expect(errors).toEqual([])
})

test('reviewer reads a Kannada land record against an English case, and verifies it', async ({ page }) => {
  const errors = watchErrors(page)
  await enter(page, 'Reviewer')
  // ಕೆ. ನಾಗರಾಜು on the record is Nagaraju K in the case file; ಕುದೂರು is probably Kudur, for a person to confirm.
  await expect(page.getByRole('row', { name: /Beneficiary name/ })).toContainText(/K\. Nagaraju.*Match/s)
  const village = page.getByRole('row', { name: /Village/ })
  await expect(village).toContainText('Kudooru')
  await expect(village).toContainText('Likely the same')
  await page.getByRole('button', { name: 'Mark verified' }).click()
  await expect(page.getByRole('button', { name: /Pending review · 0/ })).toBeVisible()
  expect(errors).toEqual([])
})

test('family approves the loan with the one-time code, and it reaches the public log', async ({ page }) => {
  const errors = watchErrors(page)
  await enter(page, 'Family')
  await page.getByRole('button', { name: 'Open the family’s phone view'.replace('’', "'") }).click()
  const phone = page.locator('.phone-preview')
  await phone.getByRole('button', { name: 'I agree' }).click()
  const code = (await phone.getByText(/approval code \d{6}/).innerText()).match(/\d{6}/)![0]
  await phone.locator('#otp').fill(code)
  await phone.getByRole('button', { name: 'Confirm' }).click()
  await expect(phone).toContainText(/done|approved|thank/i)

  await page.goto('/#/log')
  const entry = page.locator('li, article').filter({ hasText: '₹70,000' }).first()
  await expect(entry).toBeVisible()
  await expect(page.getByText(/Signature valid/)).toBeVisible()
  expect(errors).toEqual([])
})

test('a wrong code is refused and nothing runs', async ({ page }) => {
  await enter(page, 'Family')
  await page.getByRole('button', { name: "Open the family's phone view" }).click()
  const phone = page.locator('.phone-preview')
  await phone.getByRole('button', { name: 'I agree' }).click()
  const code = (await phone.getByText(/approval code \d{6}/).innerText()).match(/\d{6}/)![0]
  await phone.locator('#otp').fill(code === '000000' ? '111111' : '000000')
  await phone.getByRole('button', { name: 'Confirm' }).click()
  await expect(phone).toContainText(/wrong|incorrect|does not match|try again/i)
  await page.goto('/#/log')
  await expect(page.getByText(/Signature valid/)).toBeVisible()
  await expect(page.getByText('₹70,000')).toHaveCount(0)
})
