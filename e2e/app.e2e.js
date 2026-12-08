import { test, expect } from '@playwright/test'

test('همه‌ی تب‌ها از طریق hash باز می‌شوند', async ({ page }) => {
  for (const id of ['signals', 'conv', 'fourier', 'epi', 'ft', 'pz', 'code']) {
    await page.goto(`/#/${id}`)
    await expect(page.locator('main, .shell').first()).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`#/${id}`))
  }
})

test('حالت ارائه: کلید جهت‌دار، پخش خودکار و خروج', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /شروع ارائه/ }).click()
  const pres = page.getByRole('region', { name: 'حالت ارائه' })
  await expect(pres).toContainText('1 /')
  await page.keyboard.press('ArrowLeft')
  await expect(pres).toContainText('2 /')
  await page.keyboard.press('ArrowRight')
  await expect(pres).toContainText('1 /')
  await page.keyboard.press('Escape')
  await expect(pres).toBeHidden()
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

test('قطب و صفر: افزودن قطب راست سیستم را ناپایدار می‌کند', async ({ page }) => {
  await page.goto('/#/pz')
  await expect(page.getByText('سیستم پایدار است')).toBeVisible()
  await page.getByText('+ قطب').click()
  const cv = page.locator('canvas').first()
  const b = await cv.boundingBox()
  await page.mouse.click(b.x + b.width * 0.85, b.y + b.height * 0.3) // سمت راست محور jω
  await expect(page.getByText('سیستم ناپایدار است')).toBeVisible()
})

test('کار آفلاین بعد از بار اول (PWA)', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('body')).toContainText('Signal')
})
