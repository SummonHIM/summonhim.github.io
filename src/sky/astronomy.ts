import {
  Body,
  Equator,
  Illumination,
  MoonPhase,
  Observer,
  SiderealTime,
} from 'astronomy-engine'
import { DEG2RAD, RAD2DEG, dot, raDecToVector, spin, type Vec3 } from './vec'

export interface Horizon {
  /** 天顶方向 */
  uz: Vec3
  /** 正北方向 */
  un: Vec3
  /** 正西方向 */
  uw: Vec3
}

export interface LocalPoint {
  /** 本地 (东, 北, 天顶) 单位向量 */
  enu: Vec3
  /** 高度角（度） */
  alt: number
}

/**
 * 用与 astronomy-engine Horizon() 相同的做法，一次性算出观测者的地平坐标基向量。
 * 之后逐点只用点乘即可，避免上万次重复三角函数。
 */
export function makeHorizon(date: Date, lat: number, lon: number): Horizon {
  const sinLat = Math.sin(lat * DEG2RAD)
  const cosLat = Math.cos(lat * DEG2RAD)
  const sinLon = Math.sin(lon * DEG2RAD)
  const cosLon = Math.cos(lon * DEG2RAD)

  const uze: Vec3 = [cosLat * cosLon, cosLat * sinLon, sinLat]
  const une: Vec3 = [-sinLat * cosLon, -sinLat * sinLon, cosLat]
  const uwe: Vec3 = [sinLon, -cosLon, 0]
  const angle = -15 * SiderealTime(date)

  return {
    uz: spin(angle, uze),
    un: spin(angle, une),
    uw: spin(angle, uwe),
  }
}

export function equatorialToLocal(p: Vec3, hor: Horizon): LocalPoint {
  const up = dot(p, hor.uz)
  const north = dot(p, hor.un)
  const west = dot(p, hor.uw)
  const enu: Vec3 = [-west, north, up]
  const alt = Math.asin(Math.max(-1, Math.min(1, up))) * RAD2DEG
  return { enu, alt }
}

/** 本地地平线向量的高度角（度），无需建完整 LocalPoint。 */
export function localAltitude(p: Vec3, hor: Horizon): number {
  return Math.asin(Math.max(-1, Math.min(1, dot(p, hor.uz)))) * RAD2DEG
}

function bodyVector(body: Body, date: Date, observer: Observer): Vec3 {
  const eq = Equator(body, date, observer, false, true)
  return raDecToVector(eq.ra * 15, eq.dec)
}

export interface BodyPoint {
  body: Body
  label: string
  enu: Vec3
  alt: number
  mag: number
}

const PLANET_DEFS: { body: Body; label: string }[] = [
  { body: Body.Moon, label: '月球' },
  { body: Body.Venus, label: '金星' },
  { body: Body.Jupiter, label: '木星' },
  { body: Body.Mars, label: '火星' },
  { body: Body.Saturn, label: '土星' },
]

export function computeBodies(
  date: Date,
  observer: Observer,
  hor: Horizon,
): BodyPoint[] {
  return PLANET_DEFS.map(({ body, label }) => {
    const local = equatorialToLocal(bodyVector(body, date, observer), hor)
    let mag = 0
    try {
      mag = Illumination(body, date).mag
    } catch {
      mag = 0
    }
    return { body, label, enu: local.enu, alt: local.alt, mag }
  })
}

export function sunAltitude(
  date: Date,
  observer: Observer,
  hor: Horizon,
): number {
  return localAltitude(bodyVector(Body.Sun, date, observer), hor)
}

export function sunLocal(
  date: Date,
  observer: Observer,
  hor: Horizon,
): LocalPoint {
  return equatorialToLocal(bodyVector(Body.Sun, date, observer), hor)
}

/** 月相角：0=新月，90=上弦，180=满月，270=下弦。 */
export function moonPhaseAngle(date: Date): number {
  return MoonPhase(date)
}

export function moonPhaseFraction(date: Date): number {
  try {
    return Illumination(Body.Moon, date).phase_fraction
  } catch {
    return 0.5
  }
}

/**
 * 日光罩强度（0 为纯夜空，1 为正午）。用于在深色星空上叠一层很淡的日光，
 * 并据此压暗星点，而不是把天空刷成白天。
 */
export function daylightFactor(sunAlt: number): number {
  if (sunAlt <= -12) return 0
  if (sunAlt >= 12) return 1
  return (sunAlt + 12) / 24
}
