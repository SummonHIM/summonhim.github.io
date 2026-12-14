import type { Camera } from './projection'
import { projectLocal } from './projection'
import type { BodyPoint, Horizon } from './astronomy'
import { equatorialToLocal } from './astronomy'
import { altAzToVector, type Vec3 } from './vec'

export interface CatalogStar {
  v: Vec3
  mag: number
  bv: number
}

export interface CatalogSegment {
  a: Vec3
  b: Vec3
  id: string
}

export interface CatalogLabel {
  v: Vec3
  text: string
  id: string
}

export interface MwRing {
  points: Vec3[]
  /** 亮度层级（1 最暗的外晕 … 5 最亮的银心），用来让银河由外向内渐亮。 */
  weight: number
}

export interface Catalog {
  stars: CatalogStar[]
  segments: CatalogSegment[]
  labels: CatalogLabel[]
  mw: MwRing[]
}

export interface RenderOptions {
  ctx: CanvasRenderingContext2D
  cam: Camera
  hor: Horizon
  catalog: Catalog
  bodies: BodyPoint[]
  sunEnu: Vec3
  sunAlt: number
  daylight: number
  moonPhase: number
}

const CONSTELLATION_FONT =
  '600 12px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'
const BODY_FONT =
  '600 11px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'

type Rgb = [number, number, number]

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  const k = Math.max(0, Math.min(1, t))
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ]
}

function rgb(c: Rgb): string {
  return `rgb(${c[0]} ${c[1]} ${c[2]})`
}

function rgba(c: Rgb, alpha: number): string {
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/** 由色指数 B−V 近似恒星颜色（−0.4 蓝 … 3.3 红）。 */
export function bvToColor(bv: number): string {
  const clamp = Math.max(-0.4, Math.min(3.3, bv))
  const stops = [
    { at: -0.4, c: [154, 176, 255] },
    { at: 0.0, c: [191, 208, 255] },
    { at: 0.4, c: [232, 238, 255] },
    { at: 0.8, c: [255, 255, 250] },
    { at: 1.4, c: [255, 244, 224] },
    { at: 2.0, c: [255, 222, 186] },
    { at: 3.3, c: [255, 190, 150] },
  ]
  let lo = stops[0]
  let hi = stops[stops.length - 1]
  for (let i = 0; i < stops.length - 1; i++) {
    if (clamp >= stops[i].at && clamp <= stops[i + 1].at) {
      lo = stops[i]
      hi = stops[i + 1]
      break
    }
  }
  const t = hi.at === lo.at ? 0 : (clamp - lo.at) / (hi.at - lo.at)
  const r = Math.round(lo.c[0] + (hi.c[0] - lo.c[0]) * t)
  const g = Math.round(lo.c[1] + (hi.c[1] - lo.c[1]) * t)
  const b = Math.round(lo.c[2] + (hi.c[2] - lo.c[2]) * t)
  return `rgb(${r} ${g} ${b})`
}

export function starRadius(mag: number): number {
  return Math.max(0.55, Math.min(2.8, 0.6 + (6 - mag) * 0.32))
}

export function starAlpha(mag: number): number {
  return Math.max(0.34, Math.min(1, 0.36 + (6 - mag) * 0.09))
}

const BODY_COLORS: Record<string, string> = {
  月球: '#f2f4f9',
  金星: '#f6efd0',
  木星: '#efe6cf',
  火星: '#ff9a6b',
  土星: '#f2e2b0',
}

function inView(x: number, y: number, cam: Camera, margin = 80): boolean {
  return (
    x > -margin &&
    x < cam.width + margin &&
    y > -margin &&
    y < cam.height + margin
  )
}

export function renderSky(options: RenderOptions): void {
  const { ctx, cam, hor, catalog, bodies, sunAlt, daylight } = options
  const { width, height } = cam

  ctx.clearRect(0, 0, width, height)

  // --- sky base, brighter as the sun climbs (but never a bright white day) ---
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, rgb(mixRgb([4, 6, 11], [40, 56, 84], daylight * 0.6)))
  sky.addColorStop(
    0.55,
    rgb(mixRgb([7, 10, 18], [52, 70, 100], daylight * 0.55)),
  )
  sky.addColorStop(1, rgb(mixRgb([10, 17, 32], [70, 88, 116], daylight * 0.48)))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  const southHorizon = projectLocal(altAzToVector(0, 180), cam)
  const horizonY = southHorizon.front ? southHorizon.y : height * 0.72

  // smooth horizon haze that sinks into the ground instead of a bright ring
  const haze = mixRgb([44, 70, 116], [156, 174, 202], daylight)
  const hazeTopY = Math.max(0, horizonY - height * 0.58)
  const hazeGrad = ctx.createLinearGradient(0, hazeTopY, 0, height)
  hazeGrad.addColorStop(0, rgba(haze, 0))
  hazeGrad.addColorStop(0.72, rgba(haze, 0.04 + 0.13 * daylight))
  hazeGrad.addColorStop(1, rgba(haze, 0.02 + 0.05 * daylight))
  ctx.fillStyle = hazeGrad
  ctx.fillRect(0, hazeTopY, width, height - hazeTopY)

  // --- milky way (soft glow; fills the whole canvas, no horizon clip) ---
  {
    const mwLayer = document.createElement('canvas')
    mwLayer.width = Math.max(1, Math.round(width))
    mwLayer.height = Math.max(1, Math.round(height))
    const mwCtx = mwLayer.getContext('2d')
    if (mwCtx) {
      mwCtx.globalCompositeOperation = 'lighter'
      for (const { points, weight } of catalog.mw) {
        const path = new Path2D()
        let started = false
        let anyVisible = false
        for (const v of points) {
          const local = equatorialToLocal(v, hor)
          const p = projectLocal(local.enu, cam)
          if (!p.front || !Number.isFinite(p.x) || !Number.isFinite(p.y)) {
            started = false
            continue
          }
          if (!started) {
            path.moveTo(p.x, p.y)
            started = true
          } else {
            path.lineTo(p.x, p.y)
          }
          anyVisible = true
        }
        if (anyVisible) {
          // 外晕很淡，越靠近银心越亮，形成柔和的内高光。
          const k = Math.max(0, Math.min(5, weight)) / 5
          mwCtx.fillStyle = `rgba(150,172,214,${0.035 + 0.07 * k})`
          mwCtx.fill(path)
        }
      }

      // 整团一次性重模糊，边界化进夜空；不裁地平线，整幅铺满交给地面层遮挡。
      const blurPx = Math.max(18, Math.round(width * 0.02))
      ctx.filter = `blur(${blurPx}px)`
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.7 * (1 - 0.6 * daylight)
      ctx.drawImage(mwLayer, 0, 0, width, height)
      ctx.filter = 'none'
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
    }
  }

  // --- stars (fade toward the horizon instead of a hard cut, so sky & ground blend) ---
  const starFactor = 1 - 0.55 * daylight
  for (const star of catalog.stars) {
    const local = equatorialToLocal(star.v, hor)
    if (local.alt < -1) continue
    const p = projectLocal(local.enu, cam)
    if (!p.front || !inView(p.x, p.y, cam)) continue
    const fade = smoothstep(-1, 9, local.alt)
    const a = starAlpha(star.mag) * starFactor * fade
    if (a <= 0.01) continue
    const r = starRadius(star.mag)
    ctx.fillStyle = bvToColor(star.bv)
    ctx.globalAlpha = a
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fill()
    if (star.mag < 1.8) {
      ctx.globalAlpha = a * 0.16
      ctx.beginPath()
      ctx.arc(p.x, p.y, r * 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1

  // --- constellation lines (uniform style, gentle horizon fade) ---
  for (const seg of catalog.segments) {
    const a = equatorialToLocal(seg.a, hor)
    const b = equatorialToLocal(seg.b, hor)
    const minAlt = Math.min(a.alt, b.alt)
    if (minAlt < -0.5) continue
    const pa = projectLocal(a.enu, cam)
    const pb = projectLocal(b.enu, cam)
    if (!pa.front || !pb.front) continue
    if (!inView(pa.x, pa.y, cam, 120) && !inView(pb.x, pb.y, cam, 120)) {
      continue
    }
    const fade = smoothstep(-0.5, 8, minAlt)
    ctx.strokeStyle = `rgba(150,172,196,${0.24 * fade})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(pa.x, pa.y)
    ctx.lineTo(pb.x, pb.y)
    ctx.stroke()
  }

  // --- constellation labels ---
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = CONSTELLATION_FONT
  ctx.fillStyle = 'rgba(210,222,236,0.62)'
  for (const label of catalog.labels) {
    const local = equatorialToLocal(label.v, hor)
    if (local.alt < 4) continue
    const p = projectLocal(local.enu, cam)
    if (!p.front || !inView(p.x, p.y, cam, 40)) continue
    if (p.y < 58) continue
    ctx.fillText(label.text, p.x, p.y)
  }

  // --- sun glow (subtle dawn / dusk hint) ---
  if (sunAlt > -10) {
    const sun = projectLocal(options.sunEnu, cam)
    if (sun.front && Number.isFinite(sun.x) && Number.isFinite(sun.y)) {
      const intensity = Math.max(0, Math.min(1, (sunAlt + 10) / 20))
      const radius = Math.max(cam.width, cam.height) * 0.55
      const g = ctx.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, radius)
      g.addColorStop(0, `rgba(255,180,120,${0.2 * intensity})`)
      g.addColorStop(0.5, `rgba(200,140,110,${0.09 * intensity})`)
      g.addColorStop(1, 'rgba(160,120,100,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, width, height)
    }
  }

  // --- moon & planets ---
  for (const body of bodies) {
    if (body.alt < -0.5) continue
    const p = projectLocal(body.enu, cam)
    if (!p.front || !inView(p.x, p.y, cam)) continue
    const isMoon = body.label === '月球'
    const color = BODY_COLORS[body.label] ?? '#e6eaf2'
    const r = isMoon ? 6 : Math.max(1.4, Math.min(3.2, 2.6 - body.mag * 0.18))

    if (isMoon) {
      const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.4)
      halo.addColorStop(0, 'rgba(226,233,246,0.28)')
      halo.addColorStop(1, 'rgba(226,233,246,0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(p.x, p.y, r * 3.4, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.fillStyle = color
      ctx.globalAlpha = 0.92
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }

    if (p.y > 58) {
      ctx.font = BODY_FONT
      ctx.fillStyle = 'rgba(224,230,240,0.72)'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(body.label, p.x + r + 5, p.y)
    }
  }
}
