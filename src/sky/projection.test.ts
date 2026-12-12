import { describe, expect, it } from 'vitest'
import { DEFAULT_CAMERA, makeCamera, projectLocal } from './projection'
import { altAzToVector } from './vec'

describe('makeCamera / projectLocal', () => {
  it('projects the view centre to the canvas centre', () => {
    const cam = makeCamera(1200, 800)
    const p = projectLocal(altAzToVector(cam.alt, cam.az), cam)
    expect(p.front).toBe(true)
    expect(p.x).toBeCloseTo(cam.cx, 5)
    expect(p.y).toBeCloseTo(cam.cy, 5)
  })

  it('puts the southern horizon below the centre', () => {
    const cam = makeCamera(1200, 800)
    const p = projectLocal(altAzToVector(0, 180), cam)
    expect(p.front).toBe(true)
    expect(p.x).toBeCloseTo(cam.cx, 3)
    expect(p.y).toBeGreaterThan(cam.cy)
  })

  it('keeps the horizon near the configured fraction of the height', () => {
    const cam = makeCamera(1200, 800)
    const p = projectLocal(altAzToVector(0, 180), cam)
    expect(p.y / cam.height).toBeCloseTo(DEFAULT_CAMERA.horizon, 1)
  })

  it('reports points behind the camera as not front-facing', () => {
    const cam = makeCamera(1200, 800)
    const behind = projectLocal(altAzToVector(-40, 0), cam)
    expect(behind.front).toBe(false)
  })
})
