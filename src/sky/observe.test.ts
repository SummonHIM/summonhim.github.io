import { afterEach, describe, expect, it, vi } from 'vitest'
import { fallbackLocation, requestLocation } from './observe'
import { FALLBACK_LOCATION } from '../consts'

type Success = (position: GeolocationPosition) => void
type Failure = (error: GeolocationPositionError) => void

const hadGeolocation = 'geolocation' in navigator
const originalGeolocation = navigator.geolocation

afterEach(() => {
  vi.restoreAllMocks()
  if (hadGeolocation) {
    Object.defineProperty(navigator, 'geolocation', {
      value: originalGeolocation,
      configurable: true,
    })
  } else {
    delete (navigator as { geolocation?: unknown }).geolocation
  }
})

/** 用可控的 getCurrentPosition 替换浏览器定位，返回它的调用记录。 */
function stubGeolocation(
  impl: (success: Success, failure: Failure, options?: PositionOptions) => void,
) {
  const spy = vi.fn(impl)
  Object.defineProperty(navigator, 'geolocation', {
    value: { getCurrentPosition: spy },
    configurable: true,
  })
  return spy
}

const positionOf = (lat: number, lon: number): GeolocationPosition =>
  ({ coords: { latitude: lat, longitude: lon } }) as GeolocationPosition

describe('fallbackLocation', () => {
  it('returns the configured fallback observer', () => {
    expect(fallbackLocation()).toEqual({
      lat: FALLBACK_LOCATION.lat,
      lon: FALLBACK_LOCATION.lon,
      label: FALLBACK_LOCATION.label,
      source: 'fallback',
    })
  })

  it('returns a fresh object each time', () => {
    const first = fallbackLocation()
    first.lat = 0
    expect(fallbackLocation().lat).toBe(FALLBACK_LOCATION.lat)
  })
})

describe('requestLocation', () => {
  it('falls back when the browser has no geolocation API', async () => {
    delete (navigator as { geolocation?: unknown }).geolocation
    await expect(requestLocation()).resolves.toEqual(fallbackLocation())
  })

  it('uses the device position when permission is granted', async () => {
    stubGeolocation((success) => success(positionOf(31.2304, 121.4737)))
    await expect(requestLocation()).resolves.toEqual({
      lat: 31.2304,
      lon: 121.4737,
      label: '你的位置',
      source: 'device',
    })
  })

  it('falls back silently when permission is denied', async () => {
    stubGeolocation((_success, failure) =>
      failure({ code: 1, message: 'denied' } as GeolocationPositionError),
    )
    await expect(requestLocation()).resolves.toEqual(fallbackLocation())
  })

  it('falls back when getCurrentPosition throws synchronously', async () => {
    stubGeolocation(() => {
      throw new Error('insecure context')
    })
    await expect(requestLocation()).resolves.toEqual(fallbackLocation())
  })

  it('asks for a relaxed fix that is cached for ten minutes', async () => {
    const spy = stubGeolocation((success) => success(positionOf(0, 0)))
    await requestLocation(3000)

    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy.mock.calls[0][2]).toEqual({
      enableHighAccuracy: false,
      timeout: 3000,
      maximumAge: 600000,
    })
  })

  it('defaults to an eight second timeout', async () => {
    const spy = stubGeolocation((success) => success(positionOf(0, 0)))
    await requestLocation()
    expect(spy.mock.calls[0][2]?.timeout).toBe(8000)
  })

  it('keeps the first answer when the browser calls back twice', async () => {
    stubGeolocation((success, failure) => {
      success(positionOf(23.1255, 113.2644))
      failure({ code: 2, message: 'late' } as GeolocationPositionError)
      success(positionOf(0, 0))
    })
    const result = await requestLocation()
    expect(result.source).toBe('device')
    expect(result.lat).toBeCloseTo(23.1255, 4)
  })

  it('leaves the browser to time out instead of hanging on its own timer', async () => {
    // 浏览器会按 timeout 回调失败；这里锁住「不 reject、不自己计时」的约定，
    // 免得以后有人把静默回退改成抛错，让星图整块画不出来。
    stubGeolocation(() => {})
    const raced = await Promise.race([
      requestLocation().then(() => 'settled'),
      new Promise((resolve) => setTimeout(() => resolve('pending'), 50)),
    ])
    expect(raced).toBe('pending')
  })
})
