import { expect, type Page } from '@playwright/test'

/** Collects uncaught page errors so a test can assert none happened. */
export function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  return errors
}

/** From the landing page into the demo, as one of the three roles or with everything open. */
export async function enter(page: Page, as: 'Field officer' | 'Reviewer' | 'Family' | 'everything') {
  await page.goto('/')
  await page.getByRole('button', { name: /Access the platform/ }).first().click()
  if (as === 'everything') await page.getByRole('button', { name: /Open everything/ }).first().click()
  else await page.locator('.auth-roles button', { hasText: as }).click()
  await expect(page.locator('main')).toBeVisible()
}

export const STAFF_PAGES = ['overview', 'beneficiaries', 'case/1', 'verification', 'finance', 'construction?case=1', 'intelligence', 'recorder', 'audit', 'team', 'tour', 'linked']
