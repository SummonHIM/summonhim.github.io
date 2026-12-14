import { describe, expect, it } from 'vitest'
import { Body } from 'astronomy-engine'
import {
  bvToColor,
  renderSky,
  starAlpha,
  starRadius,
  type Catalog,
} from './render'
import { equatorialToLocal, makeHorizon, type Horizon } from './astronomy'
import { makeCamera } from './projection'
import { raDecToVector, type Vec3 } from './vec'

const parseRgb = (color: string): [number, number, number] => {
  const match = /^rgb\((\d+) (\d+) (\d+)\)$/.exec(color)
  if (!match) throw new Error(`unexpected colour: ${color}`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

describe('bvToColor', () => {
  it('returns a CSS colour for every colour index', () => {
    for (const bv of [-0.4, -0.1, 0.3, 0.65, 1.2, 2.2, 3.3]) {
      expect(bvToColor(bv)).toMatch(/^rgb\(\d{1,3} \d{1,3} \d{1,3}\)$/)
    }
  })

  it('clamps beyond the sampled range instead of extrapolating', () => {
    expect(bvToColor(-5)).toBe(bvToColor(-0.4))
    expect(bvToColor(9)).toBe(bvToColor(3.3))
    expect(parseRgb(bvToColor(-0.4))).toEqual([154, 176, 255])
    expect(parseRgb(bvToColor(3.3))).toEqual([255, 190, 150])
  })

  it('goes from blue-white to orange as B−V grows', () => {
    const samples = [-0.4, 0, 0.4, 0.8, 1.4, 2, 3.3].map((bv) =>
      parseRgb(bvToColor(bv)),
    )
    for (let i = 1; i < samples.length; i++) {
      // 红通道单调不减，蓝通道单调不增：颜色只会往暖里走。
      expect(samples[i][0]).toBeGreaterThanOrEqual(samples[i - 1][0])
      expect(samples[i][2]).toBeLessThanOrEqual(samples[i - 1][2])
    }
  })

  it('is continuous at the interior stops', () => {
    expect(parseRgb(bvToColor(0.8))).toEqual([255, 255, 250])
  })
})

describe('starRadius', () => {
  it('draws brighter stars bigger', () => {
    const mags = [-1.4, 0, 2, 4, 6]
    const radii = mags.map(starRadius)
    for (let i = 1; i < radii.length; i++) {
      expect(radii[i]).toBeLessThanOrEqual(radii[i - 1])
    }
  })

  it('stays inside the hand-tuned radius bounds', () => {
    for (const mag of [-5, -1.44, 0, 3, 6, 12]) {
      expect(starRadius(mag)).toBeGreaterThanOrEqual(0.55)
      expect(starRadius(mag)).toBeLessThanOrEqual(2.8)
    }
    expect(starRadius(6)).toBeCloseTo(0.6, 5)
  })
})

describe('starAlpha', () => {
  it('draws brighter stars more opaque', () => {
    const mags = [-1.4, 0, 2, 4, 6, 9]
    const alphas = mags.map(starAlpha)
    for (let i = 1; i < alphas.length; i++) {
      expect(alphas[i]).toBeLessThanOrEqual(alphas[i - 1])
    }
  })

  it('stays inside the hand-tuned alpha bounds', () => {
    for (const mag of [-5, -1.44, 0, 3, 6, 12]) {
      expect(starAlpha(mag)).toBeGreaterThanOrEqual(0.34)
      expect(starAlpha(mag)).toBeLessThanOrEqual(1)
    }
    expect(starAlpha(6)).toBeCloseTo(0.36, 5)
  })
})

const LAT = 23.1255
const LON = 113.2644
const hor = makeHorizon(new Date('2026-06-01T13:00:00Z'), LAT, LON)

/** 找一颗此刻正挂在相机视野正中的方向，用来做必定可见的样本。 */
function visibleDirection(horizon: Horizon): Vec3 {
  for (let ra = 0; ra < 360; ra += 2) {
    for (let dec = -70; dec <= 70; dec += 2) {
      const v = raDecToVector(ra, dec)
      const local = equatorialToLocal(v, horizon)
      if (local.alt < 35) continue
      const az = (Math.atan2(local.enu[0], local.enu[1]) * 180) / Math.PI
      if (Math.abs(((az + 360) % 360) - 180) < 25) return v
    }
  }
  throw new Error('找不到可见方向，样本条件需要调整')
}

interface StubContext {
  ctx: CanvasRenderingContext2D
  calls: string[]
  state: Record<string, unknown>
}

function createStubContext(): StubContext {
  const calls: string[] = []
  const state: Record<string, unknown> = {}
  const gradient = { addColorStop: () => {} }
  const factory = {
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    measureText: () => ({ width: 10 }),
  } as const

  const ctx = new Proxy(state, {
    get(target, prop: string) {
      if (prop in factory) return factory[prop as keyof typeof factory]
      if (prop in target) return target[prop]
      return (..._args: unknown[]) => {
        calls.push(prop)
      }
    },
    set(target, prop: string, value) {
      target[prop] = value
      return true
    },
  }) as unknown as CanvasRenderingContext2D

  return { ctx, calls, state }
}

describe('renderSky', () => {
  const cam = makeCamera(1200, 800)
  const v = visibleDirection(hor)

  const catalog: Catalog = {
    stars: [{ v, mag: 1.2, bv: 0.6 }],
    segments: [{ a: v, b: v, id: 'Sco' }],
    labels: [{ v, text: '天蝎座', id: 'Sco' }],
    mw: [],
  }

  // bodies 走的是已经算好的本地（ENU）坐标，跟恒星/星座的赤道坐标不同。
  const local = equatorialToLocal(v, hor)
  const bodies = [
    {
      body: Body.Moon,
      label: '月球',
      enu: local.enu,
      alt: local.alt,
      mag: -12,
    },
  ]

  const baseOptions = {
    cam,
    hor,
    catalog,
    bodies,
    sunEnu: v,
    sunAlt: -20,
    daylight: 0,
    moonPhase: 0,
  }

  it('draws a full night frame without throwing', () => {
    const { ctx, calls, state } = createStubContext()
    expect(() => renderSky({ ...baseOptions, ctx })).not.toThrow()

    expect(calls).toContain('clearRect')
    expect(calls).toContain('fillRect')
    expect(calls).toContain('arc')
    // 星座名与月相标签都要真的落到画布上。
    expect(calls).toContain('fillText')
    // 绘制结束后不能把 alpha 漏在非 1 的状态里，否则下一帧会整体发灰。
    expect(state.globalAlpha).toBe(1)
  })

  it('labels the constellation and the moon', () => {
    const { ctx, calls } = createStubContext()
    const texts: string[] = []
    ;(ctx as unknown as Record<string, unknown>).fillText = ((text: string) => {
      texts.push(text)
      calls.push('fillText')
    }) as unknown as CanvasRenderingContext2D['fillText']

    renderSky({ ...baseOptions, ctx })
    expect(texts).toContain('天蝎座')
    expect(texts).toContain('月球')
  })

  it('survives an empty catalog (data failed to load)', () => {
    const { ctx } = createStubContext()
    const empty: Catalog = { stars: [], segments: [], labels: [], mw: [] }
    expect(() =>
      renderSky({ ...baseOptions, ctx, catalog: empty, bodies: [] }),
    ).not.toThrow()
  })
})
