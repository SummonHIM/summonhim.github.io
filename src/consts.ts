export const SITE = 'https://www.summonhim.top'
export const SITE_NAME = 'SummonHIM'
export const AUTHENTIK_URL = 'https://auth.summonhim.top:2053/'
export const UPTIME_URL = 'https://uptime.summonhim.top/'

/** Fallback observer: 广州 · 公园前地铁站 */
export const FALLBACK_LOCATION = {
  lat: 23.1255,
  lon: 113.2644,
  label: '广州 · 公园前',
} as const

export const profile = {
  name: 'SummonHIM',
} as const

/**
 * 彩蛋锚点（赤经/赤纬，度）。用一颗亮星近似代表「男孩会抬头」的触发方向，
 * 不参与星图绘制，也不在任何界面出现，仅供姿态判定使用。
 */
export const BOY_GAZE_ANCHOR = {
  ra: 247.35,
  dec: -26.43,
} as const
