import { test, expect } from '@playwright/test'

test('همه‌ی تب‌ها از طریق hash باز می‌شوند', async ({ page }) => {
  for (const id of ['signals', 'conv', 'fourier', 'ft', 'blk', 'code']) {
    await page.goto(`/#/${id}`)
    await expect(page.locator('main, .shell').first()).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`#/${id}`))
  }
})

test('پیوند اشتراک: تنظیمات در آدرس ذخیره و بازیابی می‌شود', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#/ft')
  page.on('dialog', d => d.accept())
  await page.getByRole('button', { name: 'پیوند' }).click()
  const url = await page.evaluate(() => navigator.clipboard.readText())
  expect(url).toContain('?s=')
  await page.goto(url)
  await expect(page).toHaveURL(/#\/ft/)
})

test('کار آفلاین بعد از بار اول (PWA)', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('body')).toContainText('Signal')
})
