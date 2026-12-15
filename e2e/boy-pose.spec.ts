import { expect, test } from '@playwright/test'

test('夏夜天蝎升起时男孩抬头', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-07-15T21:00:00+08:00') })
  await page.goto('/')
  await expect(page.locator('#sky-toast [data-toast-text]')).toContainText(
    '星图',
  )
  await expect(page.locator('#boy-layer')).toHaveAttribute(
    'data-pose',
    'look-up',
  )
})

test('白天即使天蝎在天上也低头', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-15T11:49:00+08:00') })
  await page.goto('/')
  await expect(page.locator('#sky-toast [data-toast-text]')).toContainText(
    '星图',
  )
  await expect(page.locator('#boy-layer')).toHaveAttribute(
    'data-pose',
    'look-down',
  )
})
