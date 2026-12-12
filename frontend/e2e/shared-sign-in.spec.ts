import { expect, test, type Page } from '@playwright/test'

async function submit(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
}

test('the shared sign-in routes an administrator to the dashboard', async ({ page }) => {
  await page.goto('/admin/login')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('heading', { name: 'Sign in to Waypoint' })).toBeVisible()
  await submit(page, process.env.WAYPOINT_TEST_ADMIN_EMAIL ?? '', process.env.WAYPOINT_TEST_ADMIN_PASSWORD ?? '')
  await expect(page).toHaveURL(/\/admin$/)
  await expect(page.getByRole('heading', { name: 'Administration' })).toBeVisible()
})

test('a traveller signs in from the same form and cannot enter administration', async ({ page, request }) => {
  const email = `shared-sign-in-${Date.now()}@waypoint.test`
  const password = 'Traveller-test-26!'
  const csrf = await (await request.get('/api/auth/csrf')).json()
  const created = await request.post('/api/auth/register', {
    headers: { 'X-CSRF-TOKEN': csrf.token },
    data: { email, password, displayName: 'Shared sign-in traveller' },
  })
  expect(created.status()).toBe(201)
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/login$/)
  await submit(page, email, password)
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: 'Somewhere worth going.' })).toBeVisible()
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/$/)
})
