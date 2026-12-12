import { FALLBACK_LOCATION } from '../consts'

export interface ResolvedLocation {
  lat: number
  lon: number
  label: string
  source: 'device' | 'fallback'
}

export function fallbackLocation(): ResolvedLocation {
  return {
    lat: FALLBACK_LOCATION.lat,
    lon: FALLBACK_LOCATION.lon,
    label: FALLBACK_LOCATION.label,
    source: 'fallback',
  }
}

/** 加载时请求一次定位；拒绝、超时或不可用都静默回退。 */
export function requestLocation(timeout = 8000): Promise<ResolvedLocation> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve(fallbackLocation())
      return
    }

    let settled = false
    const done = (loc: ResolvedLocation): void => {
      if (!settled) {
        settled = true
        resolve(loc)
      }
    }

    try {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          done({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            label: '你的位置',
            source: 'device',
          }),
        () => done(fallbackLocation()),
        {
          enableHighAccuracy: false,
          timeout,
          maximumAge: 10 * 60 * 1000,
        },
      )
    } catch {
      done(fallbackLocation())
    }
  })
}
