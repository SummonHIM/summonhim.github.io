import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { BOY_GAZE_ANCHOR, FALLBACK_LOCATION, SITE } from '../consts'

// 星图数据是构建期生成的静态文件，运行时不校验：上游改格式、脚本漏收录星座
// 都不会有任何报错，只会安静地把星图画残。这里把「数据长什么样」钉死。
const SKY_DIR = join(process.cwd(), 'public', 'sky')
const load = <T>(file: string): T =>
  JSON.parse(readFileSync(join(SKY_DIR, file), 'utf8')) as T

interface StarFile {
  epoch: string
  stars: number[][]
}

interface Constellation {
  id: string
  zh: string
  anchor: [number, number]
  lines: number[][][]
}

interface MilkyWayFile {
  bands: { weight: number; rings: number[][][] }[]
}

const stars = load<StarFile>('stars.json')
const constellations = load<Constellation[]>('constellations.json')
const milkyway = load<MilkyWayFile>('milkyway.json')

const DEG = Math.PI / 180
const toVector = ([ra, dec]: number[]): number[] => [
  Math.cos(dec * DEG) * Math.cos(ra * DEG),
  Math.cos(dec * DEG) * Math.sin(ra * DEG),
  Math.sin(dec * DEG),
]
const angularDistance = (a: number[], b: number[]): number =>
  Math.acos(
    Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])),
  ) / DEG
/** 归一到 [-180, 180]，与数据文件的赤经约定一致。 */
const normalizeRa = (ra: number): number =>
  ((((ra + 180) % 360) + 360) % 360) - 180

/** 黄道十二宫：缺任何一个都是肉眼可见的残缺（天蝎座就曾这样丢过一次）。 */
const ZODIAC_IDS = [
  'Ari',
  'Tau',
  'Gem',
  'Cnc',
  'Leo',
  'Vir',
  'Lib',
  'Sco',
  'Sgr',
  'Cap',
  'Aqr',
  'Psc',
]

/** 最容易被认出来的非黄道星座。 */
const POPULAR_IDS = [
  'Ori',
  'UMa',
  'Cas',
  'Cyg',
  'Lyr',
  'Aql',
  'Boo',
  'CMa',
  'CMi',
  'Aur',
  'Per',
  'And',
  'Peg',
  'Cru',
  'Cen',
]

describe('stars.json', () => {
  it('stays on the J2000 epoch with a plausible number of stars', () => {
    expect(stars.epoch).toBe('J2000')
    expect(stars.stars.length).toBeGreaterThanOrEqual(4500)
  })

  it('keeps every star as [ra, dec, mag, bv]', () => {
    for (const star of stars.stars) {
      expect(star).toHaveLength(4)
      for (const value of star) expect(Number.isFinite(value)).toBe(true)
    }
  })

  it('keeps coordinates and photometry inside physical ranges', () => {
    for (const [ra, dec, mag, bv] of stars.stars) {
      expect(ra).toBeGreaterThanOrEqual(-180)
      expect(ra).toBeLessThanOrEqual(180)
      expect(dec).toBeGreaterThanOrEqual(-90)
      expect(dec).toBeLessThanOrEqual(90)
      expect(mag).toBeLessThanOrEqual(6)
      expect(mag).toBeGreaterThanOrEqual(-1.5)
      expect(bv).toBeGreaterThanOrEqual(-0.5)
      expect(bv).toBeLessThanOrEqual(4)
    }
  })

  it('still contains the brightest stars (no silent magnitude cutoff)', () => {
    const dimmest = Math.max(...stars.stars.map(([, , mag]) => mag))
    expect(dimmest).toBeCloseTo(6, 1)
    // 天狼星 -1.44、老人星 -0.62：只要漏了亮星，这里立刻炸。
    expect(Math.min(...stars.stars.map(([, , mag]) => mag))).toBeLessThan(-1)
  })
})

describe('constellations.json', () => {
  it('has unique ids and unique Chinese labels', () => {
    const ids = constellations.map((c) => c.id)
    const labels = constellations.map((c) => c.zh)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(labels).size).toBe(labels.length)
  })

  it('names every constellation in Chinese', () => {
    for (const { zh } of constellations) {
      expect(zh).toMatch(/^\p{Script=Han}{2,5}$/u)
    }
  })

  it('draws every constellation with at least one two-point line', () => {
    for (const { id, lines } of constellations) {
      expect(lines.length, `${id} 的连线段数`).toBeGreaterThan(0)
      for (const segment of lines) {
        expect(segment.length, `${id} 的线段点数`).toBeGreaterThanOrEqual(2)
        for (const [ra, dec] of segment) {
          expect(Number.isFinite(ra) && Number.isFinite(dec)).toBe(true)
          expect(Math.abs(ra)).toBeLessThanOrEqual(360)
          expect(Math.abs(dec)).toBeLessThanOrEqual(90)
        }
      }
    }
  })

  it('places every label near its own stick figure', () => {
    for (const { id, zh, anchor, lines } of constellations) {
      const a = toVector(anchor)
      const distance = Math.min(
        ...lines.flat().map((point) => angularDistance(a, toVector(point))),
      )
      // 上游的 anchor 偶尔落在图形外一点，实测最大 7.7°，给到 12° 的余量。
      expect(distance, `${id}（${zh}）的标注离自己的连线`).toBeLessThan(12)
    }
  })

  it('covers all twelve zodiac constellations', () => {
    const ids = new Set(constellations.map((c) => c.id))
    const missing = ZODIAC_IDS.filter((id) => !ids.has(id))
    expect(missing, '缺失的黄道星座').toEqual([])
  })

  it('covers the constellations people actually recognise', () => {
    const ids = new Set(constellations.map((c) => c.id))
    const missing = POPULAR_IDS.filter((id) => !ids.has(id))
    expect(missing, '缺失的热门星座').toEqual([])
  })

  it('anchors the boy easter egg inside Scorpius', () => {
    const scorpius = constellations.find((c) => c.id === 'Sco')
    expect(scorpius, '男孩抬头彩蛋依赖天蝎座').toBeDefined()

    const anchor = scorpius as Constellation
    const gaze = toVector([
      normalizeRa(BOY_GAZE_ANCHOR.ra),
      BOY_GAZE_ANCHOR.dec,
    ])
    const distance = Math.min(
      ...anchor.lines
        .flat()
        .map((point) => angularDistance(gaze, toVector(point))),
    )
    // 锚点取的心宿二，是天蝎连线的一个顶点：图和彩蛋必须指向同一片天。
    expect(distance, '彩蛋锚点离天蝎座连线的距离').toBeLessThan(2)
  })
})

describe('milkyway.json', () => {
  it('keeps the glow bands renderable', () => {
    expect(milkyway.bands.length).toBeGreaterThanOrEqual(3)
    for (const { weight, rings } of milkyway.bands) {
      expect(weight).toBeGreaterThanOrEqual(1)
      expect(weight).toBeLessThanOrEqual(5)
      expect(rings.length).toBeGreaterThan(0)
      for (const ring of rings) {
        expect(ring.length).toBeGreaterThanOrEqual(3)
        for (const [ra, dec] of ring) {
          expect(Math.abs(ra)).toBeLessThanOrEqual(360)
          expect(Math.abs(dec)).toBeLessThanOrEqual(90)
        }
      }
    }
  })
})

describe('data credits', () => {
  it('ships the attribution file the licence requires', () => {
    const file = join(SKY_DIR, 'CREDITS.txt')
    expect(existsSync(file)).toBe(true)
    const text = readFileSync(file, 'utf8')
    expect(text).toContain('d3-celestial')
    expect(text).toContain('Astronomy Engine')
  })
})

describe('runtime fallbacks', () => {
  it('points at a real place on Earth', () => {
    expect(Math.abs(FALLBACK_LOCATION.lat)).toBeLessThanOrEqual(90)
    expect(Math.abs(FALLBACK_LOCATION.lon)).toBeLessThanOrEqual(180)
    expect(FALLBACK_LOCATION.label.length).toBeGreaterThan(0)
  })

  it('uses an https origin', () => {
    expect(SITE.startsWith('https://')).toBe(true)
  })
})
