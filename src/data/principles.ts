export type Principle = {
  title: string
  detail: string
}

/** 取自 resume.evaluation，用于首页「工作方式」区块 */
export const principles: Principle[] = [
  {
    title: '先备份，再变更',
    detail:
      '配置与数据经 GPG 加密签名后轮转留存 3 代；证书过期与断电这两类最常见的停机原因，都有 acme.sh 与 NUT UPS 兜底。',
  },
  {
    title: '先定位根因，再改代码',
    detail:
      'Portal 的 JS 挑战解析、跨平台服务化的差异，都是先读协议响应与日志确认原因，再动实现。',
  },
  {
    title: '依赖分层，测试补齐',
    detail:
      'gzgspd 重构为可嵌入的 engine 包并在 CI 开启 -race；Campus ISS 用 CMake + Conan 固定依赖版本。',
  },
  {
    title: 'AI 辅助，人工把关',
    detail:
      '用 AI 编程助手做重构与测试生成，产出经单元测试与代码 review 验证后才合入。',
  },
]
