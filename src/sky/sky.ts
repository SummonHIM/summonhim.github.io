import { Observer } from 'astronomy-engine'
import {
  computeBodies,
  daylightFactor,
  localAltitude,
  makeHorizon,
  sunAltitude,
  sunLocal,
} from './astronomy'
import { BOY_GAZE_ANCHOR } from '../consts'
import { makeCamera } from './projection'
import { evaluateReactions } from './reactions'
import { renderSky, type Catalog } from './render'
import { raDecToVector } from './vec'
import { requestLocation } from './observe'

interface StarFile {
  stars: number[][]
}

interface ConstellationFile {
  id: string
  zh: string
  anchor: [number, number]
  lines: number[][][]
}

interface MilkyWayFile {
  bands: { weight: number; rings: number[][][] }[]
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

async function loadCatalog(): Promise<Catalog> {
  const [stars, constellations, milkyway] = await Promise.all([
    fetchJson<StarFile>('/sky/stars.json'),
    fetchJson<ConstellationFile[]>('/sky/constellations.json'),
    fetchJson<MilkyWayFile>('/sky/milkyway.json'),
  ])

  const catalog: Catalog = {
    stars: [],
    segments: [],
    labels: [],
    mw: [],
  }

  if (stars) {
    for (const [ra, dec, mag, bv] of stars.stars) {
      catalog.stars.push({ v: raDecToVector(ra, dec), mag, bv })
    }
  }

  if (constellations) {
    for (const constellation of constellations) {
      for (const line of constellation.lines) {
        for (let i = 0; i < line.length - 1; i++) {
          catalog.segments.push({
            a: raDecToVector(line[i][0], line[i][1]),
            b: raDecToVector(line[i + 1][0], line[i + 1][1]),
            id: constellation.id,
          })
        }
      }
      catalog.labels.push({
        v: raDecToVector(constellation.anchor[0], constellation.anchor[1]),
        text: constellation.zh,
        id: constellation.id,
      })
    }
  }

  if (milkyway) {
    for (const band of milkyway.bands) {
      for (const ring of band.rings) {
        catalog.mw.push(ring.map(([ra, dec]) => raDecToVector(ra, dec)))
      }
    }
  }

  return catalog
}

function showToast(message: string): void {
  const el = document.getElementById('sky-toast')
  if (!el) return
  el.textContent = message
  el.classList.add('is-visible')
  window.setTimeout(() => el.classList.remove('is-visible'), 5000)
}

export async function initSky(): Promise<void> {
  const canvas = document.getElementById('sky') as HTMLCanvasElement | null
  if (!canvas) return
  const context = canvas.getContext('2d')
  if (!context) return
  const ctx: CanvasRenderingContext2D = context

  const boy = document.getElementById('boy-layer')

  const catalog = await loadCatalog()
  const location = await requestLocation()

  showToast(
    location.source === 'device'
      ? '当前正在使用你的位置来展示星图'
      : '未能获取定位，正在使用默认位置展示星图',
  )

  const observer = new Observer(location.lat, location.lon, 0)

  let cssWidth = 0
  let cssHeight = 0
  let dpr = 1

  function resize(): void {
    const rect = canvas!.getBoundingClientRect()
    cssWidth = Math.max(1, Math.round(rect.width))
    cssHeight = Math.max(1, Math.round(rect.height))
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas!.width = Math.round(cssWidth * dpr)
    canvas!.height = Math.round(cssHeight * dpr)
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function draw(): void {
    if (cssWidth === 0 || cssHeight === 0) {
      resize()
    }
    const date = new Date()
    const hor = makeHorizon(date, location.lat, location.lon)
    const cam = makeCamera(cssWidth, cssHeight)

    const bodies = computeBodies(date, observer, hor)
    const alt = sunAltitude(date, observer, hor)
    const daylight = daylightFactor(alt)
    const sun = sunLocal(date, observer, hor)

    const altitudeMap: Record<string, number> = {}
    for (const label of catalog.labels) {
      altitudeMap[label.id] = localAltitude(label.v, hor)
    }
    // 彩蛋锚点：不绘制、不标注，仅决定男孩姿态。
    altitudeMap.gaze = localAltitude(
      raDecToVector(BOY_GAZE_ANCHOR.ra, BOY_GAZE_ANCHOR.dec),
      hor,
    )

    const reaction = evaluateReactions(altitudeMap)
    if (boy) {
      boy.setAttribute('data-pose', reaction.pose)
    }

    renderSky({
      ctx,
      cam,
      hor,
      catalog,
      bodies,
      sunEnu: sun.enu,
      sunAlt: alt,
      daylight,
      moonPhase: 0,
    })
  }

  resize()
  draw()

  let resizeTimer: number | undefined
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      resize()
      draw()
    }, 150)
  })

  let timer = 0
  const scheduleMinute = (): number => {
    const now = Date.now()
    const delay = 60000 - (now % 60000)
    return window.setTimeout(() => {
      draw()
      timer = scheduleMinute()
    }, delay)
  }
  timer = scheduleMinute()

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      window.clearTimeout(timer)
      draw()
      timer = scheduleMinute()
    } else {
      window.clearTimeout(timer)
    }
  })
}
