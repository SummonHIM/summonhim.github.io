import { describe, expect, it } from 'vitest'
import { Horizon, Observer } from 'astronomy-engine'
import { daylightFactor, equatorialToLocal, makeHorizon } from './astronomy'
import { RAD2DEG, raDecToVector } from './vec'

const LAT = 23.1255
const LON = 113.2644
const observer = new Observer(LAT, LON, 0)
const date = new Date('2026-06-01T13:00:00Z')
const hor = makeHorizon(date, LAT, LON)

const samples: [number, number][] = [
  [101.287, -16.716], // Sirius
  [247.352, -26.432], // southern bright star
  [279.234, 38.784], // Vega
  [-69.0, 16.5], // near the western sky
  [10.0, 60.0], // high north
]

describe('fast horizon matches astronomy-engine', () => {
  for (const [raDeg, decDeg] of samples) {
    it(`alt/az within tolerance for RA ${raDeg} Dec ${decDeg}`, () => {
      const local = equatorialToLocal(raDecToVector(raDeg, decDeg), hor)
      const raHours = (((raDeg % 360) + 360) % 360) / 15
      const ref = Horizon(date, observer, raHours, decDeg)

      const east = local.enu[0]
      const north = local.enu[1]
      let az = Math.atan2(east, north) * RAD2DEG
      if (az < 0) az += 360

      expect(Math.abs(local.alt - ref.altitude)).toBeLessThan(0.2)
      const azDiff = Math.abs(az - ref.azimuth)
      expect(Math.min(azDiff, 360 - azDiff)).toBeLessThan(0.2)
    })
  }
})

describe('daylightFactor', () => {
  it('is 0 deep at night and 1 in full day', () => {
    expect(daylightFactor(-30)).toBe(0)
    expect(daylightFactor(30)).toBe(1)
  })

  it('ramps between twilight bounds', () => {
    expect(daylightFactor(-12)).toBe(0)
    expect(daylightFactor(12)).toBe(1)
    expect(daylightFactor(0)).toBeCloseTo(0.5, 5)
  })
})
