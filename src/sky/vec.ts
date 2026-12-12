export type Vec3 = [number, number, number]

export const DEG2RAD = Math.PI / 180
export const RAD2DEG = 180 / Math.PI
export const HOUR2RAD = Math.PI / 12

export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

export function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

/** Rotate a vector about the Earth's polar axis, mirroring astronomy-engine's internal spin(). */
export function spin(angleDeg: number, v: Vec3): Vec3 {
  const a = angleDeg * DEG2RAD
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [c * v[0] + s * v[1], c * v[1] - s * v[0], v[2]]
}

/** J2000 equatorial unit vector from right ascension (degrees, d3-celestial convention) and declination. */
export function raDecToVector(raDeg: number, decDeg: number): Vec3 {
  const ra = raDeg * DEG2RAD
  const dec = decDeg * DEG2RAD
  const cosDec = Math.cos(dec)
  return [cosDec * Math.cos(ra), cosDec * Math.sin(ra), Math.sin(dec)]
}

/** Local horizon (east, north, up) unit vector for an altitude/azimuth pair in degrees. */
export function altAzToVector(altDeg: number, azDeg: number): Vec3 {
  const alt = altDeg * DEG2RAD
  const az = azDeg * DEG2RAD
  const cosAlt = Math.cos(alt)
  return [cosAlt * Math.sin(az), cosAlt * Math.cos(az), Math.sin(alt)]
}
