import type { IconName } from './icons'

export type Link = {
  label: string
  icon: IconName
  value: string
  href?: string
  /** 有值时渲染为按钮，点击打开对应 id 的对话框 */
  dialog?: string
}

/** 按常用程度排序：邮箱 / QQ / Steam / 微信 / Telegram / B站 / X / GitHub */
export const links: Link[] = [
  {
    label: '邮箱',
    icon: 'mail',
    value: 'summonhim@summonhim.top',
    href: 'mailto:summonhim@summonhim.top',
  },
  {
    label: 'QQ',
    icon: 'qq',
    value: '2239760702',
    href: 'https://qm.qq.com/q/lYZ8auKT72',
    dialog: 'qq-dialog',
  },
  {
    label: 'Steam',
    icon: 'steam',
    value: 'SummonHIM',
    href: 'https://steamcommunity.com/id/SummonHIM',
  },
  {
    label: '微信',
    icon: 'wechat',
    value: 'SummonHIM',
    dialog: 'wechat-dialog',
  },
  {
    label: 'Telegram',
    icon: 'telegram',
    value: 'SummonHIM',
    href: 'https://t.me/SummonHIM',
  },
  {
    label: 'BiliBili',
    icon: 'bilibili',
    value: 'SummonHIM',
    href: 'https://space.bilibili.com/21899295',
  },
  {
    label: 'Twitter',
    icon: 'x',
    value: 'SummonH1M',
    href: 'https://x.com/SummonH1M',
  },
  {
    label: 'GitHub',
    icon: 'github',
    value: 'SummonHIM',
    href: 'https://github.com/SummonHIM',
  },
]
