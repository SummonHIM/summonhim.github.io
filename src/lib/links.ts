import type { IconName } from './icons'

export type Availability = '经常' | '偶尔' | '不经常'

export type Link = {
  label: string
  icon: IconName
  value: string
  href?: string
  /** 有值时渲染为按钮，点击打开对应 id 的对话框 */
  dialog?: string
  /** 在线频率 */
  availability: Availability
}

export const availabilityNote: Record<Availability, string> = {
  经常: '经常在线',
  偶尔: '偶尔在线',
  不经常: '不经常在线',
}

/** 信号格数，用于在线强度提示 */
export const availabilityLevel: Record<Availability, number> = {
  经常: 3,
  偶尔: 2,
  不经常: 1,
}

/** 按常用程度排序：邮箱 / QQ / Steam / 微信 / Telegram / B站 / X / GitHub */
export const links: Link[] = [
  {
    label: '邮箱',
    icon: 'mail',
    value: 'summonhim@summonhim.top',
    href: 'mailto:summonhim@summonhim.top',
    availability: '经常',
  },
  {
    label: 'QQ',
    icon: 'qq',
    value: '2239760702',
    href: 'https://qm.qq.com/q/lYZ8auKT72',
    dialog: 'qq-dialog',
    availability: '经常',
  },
  {
    label: 'Steam',
    icon: 'steam',
    value: 'SummonHIM',
    href: 'https://steamcommunity.com/id/SummonHIM',
    availability: '经常',
  },
  {
    label: '微信',
    icon: 'wechat',
    value: 'SummonHIM',
    dialog: 'wechat-dialog',
    availability: '偶尔',
  },
  {
    label: 'Telegram',
    icon: 'telegram',
    value: 'SummonHIM',
    href: 'https://t.me/SummonHIM',
    availability: '偶尔',
  },
  {
    label: 'BiliBili',
    icon: 'bilibili',
    value: 'SummonHIM',
    href: 'https://space.bilibili.com/21899295',
    availability: '偶尔',
  },
  {
    label: 'Twitter',
    icon: 'x',
    value: 'SummonH1M',
    href: 'https://x.com/SummonH1M',
    availability: '偶尔',
  },
  {
    label: 'GitHub',
    icon: 'github',
    value: 'SummonHIM',
    href: 'https://github.com/SummonHIM',
    availability: '不经常',
  },
]
