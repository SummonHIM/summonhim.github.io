import { expect, test } from '@playwright/test'

test('首页渲染关键区块', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.hero h1')).toHaveText('SummonHIM')
  await expect(page.locator('.hero .tagline')).toBeVisible()
  await expect(page.locator('#about')).toBeVisible()
  await expect(page.locator('#principles')).toBeVisible()
  await expect(page.locator('#projects')).toBeVisible()
  await expect(page.locator('#him')).toBeVisible()
})

test('首页工作方式区块渲染四条', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#principles h2')).toHaveText('工作方式')
  const items = page.locator('#principles .list > li')
  await expect(items).toHaveCount(4)
  for (const item of await items.all()) {
    await expect(item.locator('h3')).not.toBeEmpty()
    await expect(item.locator('p')).not.toBeEmpty()
  }
})

test('信任链页渲染信任卡片', async ({ page }) => {
  await page.goto('/trust')
  await expect(page.locator('h1')).toHaveText('你真的信任我吗？')
  await expect(page.locator('.cards')).toBeVisible()
  await expect(page.locator('.card')).toHaveCount(2)
})

test('隐私政策页渲染正文', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.locator('article.prose')).toBeVisible()
  await expect(page.locator('#back-btn')).toBeVisible()
})

test('服务条款页渲染正文', async ({ page }) => {
  await page.goto('/tos')
  await expect(page.locator('article.prose')).toBeVisible()
})

test('未知路由渲染 404 页', async ({ page }) => {
  await page.goto('/does-not-exist')
  await expect(page.locator('.code')).toHaveText('404')
  await expect(page.locator('.home')).toBeVisible()
})

test('404 页导航不渲染失效的首页锚点', async ({ page }) => {
  await page.goto('/does-not-exist')
  const nav = page.locator('.nav')
  await expect(nav.locator('nav.links')).toHaveCount(0)
  await expect(nav.locator('a.brand')).toHaveAttribute('href', '/')
  await expect(nav.locator('a, button')).toHaveCount(2)
  await expect(nav.locator('[href="#about"]')).toHaveCount(0)
  await expect(nav.locator('[href="#projects"]')).toHaveCount(0)
})

test('简历页渲染关键区块', async ({ page }) => {
  await page.goto('/resume')
  await expect(page.locator('.resume-header h1')).toHaveText('SummonHIM')
  await expect(page.locator('.resume-title')).toBeVisible()
  await expect(page.locator('.resume-skills')).toBeVisible()
  await expect(page.locator('.resume-education')).toBeVisible()
  await expect(page.locator('.resume-projects')).toBeVisible()
  await expect(page.locator('.resume-evaluation')).toBeVisible()
  await expect(page.locator('#download-pdf')).toBeDisabled()
})
