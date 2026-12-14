# summonhim.top

SummonHIM 的个人主页。首页是一块根据「此刻、此地」实时计算的真实星空：真实星表、星座连线、银河、月亮与行星，底部是山丘与一个静静坐着观星的男孩。

- **Astro** 静态站点，输出到 `dist/`
- 首页锁定深色；条款 / 隐私 / 信任链支持深色、浅色与跟随系统
- 天文计算使用 [Astronomy Engine](https://github.com/cosinekitty/astronomy)（MIT）
- 星空数据来自 [d3-celestial](https://github.com/ofrohn/d3-celestial)（BSD-3-Clause，Hipparcos / IAU / Stellarium）

## 本地开发

```sh
npm install
npm run dev
```

## 构建

```sh
npm run build      # 输出到 dist/
npm run preview    # 预览构建结果
npm run check      # 类型检查
npm run test       # 单元测试（vitest）
npm run test:e2e   # 端到端测试（Playwright，会先构建再起 preview）
```

首次跑 E2E 需要浏览器：`npx playwright install chromium`。

测试分层：

- `src/**/*.test.ts` —— 单元与组件级测试；其中 `src/sky/data.integrity.test.ts` 直接校验 `public/sky/*.json`（黄道十二宫齐全、坐标合法、彩蛋锚点落在天蝎座内）。
- `e2e/*.spec.ts` —— 对构建产物跑真实浏览器：星图是否真的画出像素、联系弹窗、主题切换、内页往返、移动端无横向溢出。

## 数据与资源

- `npm run sky:data` 重新从 d3-celestial 拉取并裁剪星空数据到 `public/sky/`（来源与许可见 `public/sky/CREDITS.txt`）。
- 首页定位在加载时请求；拒绝、超时或不可用时回退到广州 · 公园前。位置只在本机计算，不上传。

## 部署

推送到 GitHub 后由现有 CI 发布到 GitHub Pages；Cloudflare Pages 已绑定该仓库，会自动部署。
