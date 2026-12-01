# 首页内容增强设计

日期：2026-12-01

## 目标

让首页（`/`）显得更丰富、更有信息量，同时不推翻现有的骨架与视觉语言。

## 现状

`src/pages/index.astro` = `Nav → Hero → About → Projects → Gaming → Footer`。

- **Hero**：居中 logo + 名字 + 一句话 + 引用 + 9 个联系 pill。
- **About**：两段时间线式散文（2019 阿里云 → 软路由 → 虚拟化），下面接 6 组「技术栈」卡片，共 20 项服务。
- **Projects**：3 组共 19 个项目，只渲染 `featured` 的 6 个。
- **Gaming**：2 张社群卡片。

## 问题（为什么现在不够丰富）

不是内容少，是**形态单一**。去掉 Hero 后，三个 section 都用同一种描边圆角卡片 + 同一种「粗体名称 + 灰色小字」的信息形态，一路刷下来没有起伏。继续往这个结构里加卡片只会让页面更长、观感不变。

同时，站内已有的高价值信息全被压在首页之外：

- 自托管服务规模（27 套服务 / 40 个站点入口，见 `resume.ts`）
- 从 2019 年到现在的完整历程（`aboutIntro` 里压成两句话）
- 一份能看的简历（首页正文完全不提）

## 非目标

- 不重新设计 Hero（logo、名字、引用、联系 pill 保持原样）。
- 不改 Nav（不新增第 5 个导航项，避免 390px 宽度下导航溢出）。
- 不动 Projects / Gaming 的组件结构与数据。
- 不改全局样式变量与 `global.css` 的全局规则。
- 不编造任何数据：新增文案中的数字、年份、事实全部来自 `about.ts` / `resume.ts` / `projects.ts` 或已有的 `aboutIntro` 叙述。

## 方案

### 方案 A（采纳）：保留骨架，插入两个新模块，并给 About 补一个真实入口

改动：

1. Hero 下方新增 **数字条 `Stats`**（不是卡片，是纯数字行）。
2. About 与 Projects 之间新增 **工作方式 `Principles`**（纯列表，无卡片、无圆点、无年份）。
3. About 末尾补一句真实可点的指引，把自建服务的唯一入口指向导航栏的「服务台」。

理由：三处改动分别解决「没有量化的规模感」「做事方式只能去 /resume 才看得到」「自建基础设施不可点」三个具体缺口，且各自引入了新的视觉形态（数字行 / 编号列表 / 行内链接），正面打破三连卡片的平铺感。改动集中在首页，风险最低。

**历程改为工作方式的原因（用户否决后调整）**：原计划的 `Journey` 竖向时间线被用户判为「没必要」。复盘成立 —— `aboutIntro` 本身就是按 2019 → 软路由 → 虚拟化 的时间顺序讲过来的，再画一条时间线只是把同一段叙事按年份竖着排版一遍，没有新增信息。换成 `Principles`：内容取自 `resume.evaluation`（原本只在 /resume 出现），四条陈述式的工作方法，既补上真实的首页内容缺口，又提供了一种与 About 卡片、Projects 卡片、数字行都不同的呈现形态。

### 方案 B（未采纳）：重排信息架构

首页顺序改为 Hero → 数字条 → 服务台 → 工作方式 → 精选项目 → 找我，把「关于我」拆散进服务台与工作方式，游戏区降权。

未采纳原因：这确实是「重新设计一个」，但「服务台」需要每个服务的对外地址与在线状态，站内没有这份数据，只能靠编造，违背内容真实性约束。等这份数据存在后再做。

### 方案 C（未采纳）：只修视觉节奏

一个字不加，仅让三个 section 的形态各不相同（项目改横排列表、游戏区改横幅）。

未采纳原因：用户明确说的是「再丰富点内容」，纯视觉调整不解决内容密度问题。

## 详细设计

### 1. `src/components/Stats.astro`

位置：`index.astro` 中紧跟 `<Hero />`。

结构：`<section class="stats" aria-label="概览"><div class="container"><ul class="grid">…</ul></div></section>`。

四项，值为 `<strong>`、标签为 `<span>`：

| 值 | 标签 | 来源 |
|---|---|---|
| `2019` | 折腾开始 | `aboutIntro[0]` |
| `27 套` | 自托管服务 | `resume.stats` |
| `40 个` | 站点入口 | `resume.stats` |
| `19 个` | 项目记录 | `projectGroups` 求和（保持同步） |

第 4 项由 `projectGroups` 求和得出，不写死，避免项目增减后数字失真。

样式要点：

- `border-top: 1px solid var(--border)`，`padding: 2rem 0`（覆盖全局 `section { padding: 4rem 0 }`）。
- 桌面 `grid-template-columns: repeat(4, 1fr)`；`≤640px` 改 `repeat(2, 1fr)`，行间距 1.5rem。
- 每格居中；`strong` 用 `1.5rem` / `font-weight: 700` / `var(--accent-text)` / `font-variant-numeric: tabular-nums`；`span` 用 `0.85rem` / `var(--text-muted)`。
- 无边框、无背景，保持「不是卡片」。

### 2. `src/data/principles.ts`

```ts
export type Principle = {
  title: string
  detail: string
}
export const principles: Principle[]
```

四条，全部取自 `resume.evaluation` 的既有表述，不新增事实：

1. **先备份，再变更** — 配置与数据经 GPG 加密签名后轮转留存 3 代；证书过期与断电这两类最常见的停机原因，都有 acme.sh 与 NUT UPS 兜底。
2. **先定位根因，再改代码** — Portal 的 JS 挑战解析、跨平台服务化的差异，都是先读协议响应与日志确认原因，再动实现。
3. **依赖分层，测试补齐** — gzgspd 重构为可嵌入的 engine 包并在 CI 开启 `-race`；Campus ISS 用 CMake + Conan 固定依赖版本。
4. **AI 辅助，人工把关** — 用 AI 编程助手做重构与测试生成，产出经单元测试与代码 review 验证后才合入。

### 3. `src/components/Principles.astro`

位置：`index.astro` 中 `<About />` 之后、`<Projects />` 之前。

- `<section id="principles"><div class="container"><h2 class="section-title">工作方式</h2><ol class="list">…</ol></div></section>`
- 每项：`<li>` 内 `.num`（两位序号 `01`–`04`）+ `.body`（`<h3>` 标题 + `<p>` 说明）。
- 视觉形态刻意区别于另两个区块：无边框、无背景、无圆点、无年份；序号用 `var(--accent-text)` + `tabular-nums`。
- 桌面 `grid-template-columns: repeat(2, minmax(0, 1fr))`，`gap: 1.75rem 2.5rem`；`≤720px` 收成单列。
- 说明文字 `0.9rem` / `var(--text-muted)` / `text-wrap: pretty`。
- 末尾加一行 `<a href="/resume">完整简历 →</a>`（`var(--accent-text)`，`0.9rem`），补上首页缺失的求职入口。

### 4. `Nav.astro` 的「控制台」改名「服务台」，`About.astro` 只做指引

`authentikUrl` 全站唯一入口是导航栏那一项，因此：

- `Nav.astro`：导航项文案由「控制台」改为「服务台」，链接与 `target="_blank" rel="noopener"` 不变。
- `About.astro`：技术栈网格之后加一段纯文字指引，不再输出第二个跳转链接（否则「唯一入口」不成立）。

> 以上是常驻的一部分，全部走同一个网关与同一套身份 —— 登录一次，剩下的都认得你。唯一入口在顶部导航的**服务台**。

文案拆成 `aboutOutro` + `aboutOutroTerm` 两个导出，`aboutOutroTerm` 用 `.term` 强调（`var(--text)` + `600`），与正文的 `var(--text-muted)` 拉开层次，让读者知道去导航栏找哪个词。样式：`margin-top: 1.5rem`，`font-size: 0.9rem`。

## 验收

- `npm run build` 通过，`npm run check` 无错误。
- 首页出现 `.stats`、`#principles`，且 `#about` / `#projects` / `#him` 仍在（`e2e/pages.spec.ts` 现有断言不变）。
- 390px 与 1440px 下无横向溢出，Nav 不换行、不溢出。
- 亮色 / 暗色主题下数字、序号可见且对比度足够。
- 数字条第 4 项随 `projects.ts` 条目数变化。
- `npm run format:check` 干净。
