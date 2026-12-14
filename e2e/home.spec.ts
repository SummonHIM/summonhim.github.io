import { expect, test, type Page } from '@playwright/test'

/** 采样 canvas 像素，确认星图真的画出来了而不是一块空白。 */
async function paintedRatio(
  canvas: ReturnType<Page['locator']>,
): Promise<number> {
  return canvas.evaluate((el) => {
    const node = el as HTMLCanvasElement
    const ctx = node.getContext('2d')
    if (!ctx || node.width === 0 || node.height === 0) return 0

    const { data } = ctx.getImageData(0, 0, node.width, node.height)
    let painted = 0
    let sampled = 0
    for (let y = 0; y < node.height; y += 40) {
      for (let x = 0; x < node.width; x += 40) {
        const i = (y * node.width + x) * 4
        sampled += 1
        // 夜空底色本身很暗（rgb(4 6 11) 左右），只要比纯透明亮就算画过。
        if (data[i + 3] > 0 && data[i] + data[i + 1] + data[i + 2] > 12) {
          painted += 1
        }
      }
    }
    return sampled === 0 ? 0 : painted / sampled
  })
}

function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  return errors
}

test('首页首屏渲染完成且没有脚本报错', async ({ page }) => {
  const errors = collectErrors(page)

  await page.goto('/')
  await expect(page.locator('h1')).toHaveText('SummonHIM')
  await expect(page.locator('#sky')).toBeVisible()
  await expect(page.locator('#boy-layer')).toBeVisible()

  // 星图数据是一次性 fetch 的，等它落地方能确认脚本整条链跑通。
  await expect(page.locator('#sky-toast [data-toast-text]')).toContainText(
    '星图',
  )
  expect(errors).toEqual([])
})

test('星图下载到了含天蝎座的星座数据', async ({ page }) => {
  const response = page.waitForResponse((res) =>
    res.url().includes('/sky/constellations.json'),
  )

  await page.goto('/')
  const res = await response
  expect(res.status()).toBe(200)

  const constellations = (await res.json()) as {
    id: string
    zh: string
    lines: number[][][]
  }[]
  const labels = constellations.map((item) => item.zh)
  expect(labels).toContain('天蝎座')
  expect(labels).toContain('猎户座')
  expect(constellations).toHaveLength(27)
  for (const item of constellations) {
    expect(item.lines.length, `${item.zh} 没有连线`).toBeGreaterThan(0)
  }
})

test('星图 canvas 真的被画上了像素', async ({ page }) => {
  await page.goto('/')
  const canvas = page.locator('#sky')
  await expect(canvas).toBeVisible()

  await expect
    .poll(() => paintedRatio(canvas), { timeout: 15_000 })
    .toBeGreaterThan(0.5)

  // 高清屏要按 dpr 放大 backing store，否则整块发虚。
  const ratio = await canvas.evaluate((el) => {
    const node = el as HTMLCanvasElement
    return node.width / Math.max(1, node.clientWidth)
  })
  expect(ratio).toBeGreaterThanOrEqual(1)
})

test('定位被拒绝时用默认地点出图并给出提示', async ({ page, context }) => {
  await context.clearPermissions()
  await page.goto('/')

  await expect(page.locator('#sky-toast [data-toast-text]')).toHaveText(
    '未能获取定位，正在使用默认位置展示星图',
  )
  await expect
    .poll(() => paintedRatio(page.locator('#sky')))
    .toBeGreaterThan(0.5)
})

test('联系弹窗可以打开和关闭', async ({ page }) => {
  await page.goto('/')

  const dialog = page.locator('#qq-dialog')
  await expect(dialog).not.toBeVisible()

  await page.locator('button[data-dialog="qq-dialog"]').click()
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('h2')).toHaveText('QQ')

  await dialog.locator('.dialog-close').click()
  await expect(dialog).not.toBeVisible()
})

test('新窗口打开的链接都带 noopener', async ({ page }) => {
  await page.goto('/')

  const offenders = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[target="_blank"]'))
      .map((a) => ({
        href: a.getAttribute('href') ?? '',
        rel: a.getAttribute('rel') ?? '',
      }))
      .filter(
        ({ rel }) => !rel.includes('noopener') && !rel.includes('noreferrer'),
      ),
  )
  expect(offenders).toEqual([])
})

test('页脚能进内页，内页能返回首页', async ({ page }) => {
  await page.goto('/')
  await page.locator('footer a[href="/trust"]').click()

  await expect(page).toHaveURL(/\/trust\/?$/)
  await expect(page.locator('h1')).toHaveText('你真的信任我吗？')

  await page.locator('#back-btn').click()
  await expect(page).toHaveURL(/\/$/)
})

test('文字页主题按钮循环切换并落到 html 上', async ({ page }) => {
  await page.goto('/trust')

  const toggle = page.locator('#theme-toggle')
  const root = page.locator('html')

  await expect(toggle).toHaveAttribute('data-mode', 'system')

  await toggle.click()
  await expect(toggle).toHaveAttribute('data-mode', 'light')
  await expect(root).toHaveAttribute('data-theme', 'light')

  await toggle.click()
  await expect(toggle).toHaveAttribute('data-mode', 'dark')
  await expect(root).toHaveAttribute('data-theme', 'dark')

  await toggle.click()
  await expect(toggle).toHaveAttribute('data-mode', 'system')
})

test('移动端视口没有横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(1)
})

test('基础可访问性与 SEO 信息齐全', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  expect(
    (await page.locator('meta[name="description"]').getAttribute('content')) ??
      '',
  ).not.toBe('')
  await expect(page.locator('.skip-link')).toHaveAttribute('href', '#main')
  await expect(page.locator('main#main')).toHaveCount(1)
})
