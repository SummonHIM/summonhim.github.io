import { DEG2RAD, altAzToVector, cross, dot, normalize, type Vec3 } from './vec'

export interface CameraOptions {
  /** 相机中心方位角（度，正北为 0，向南为 180） */
  az?: number
  /** 相机中心高度角（度） */
  alt?: number
  /** 期望水平视场（度） */
  hFov?: number
  /** 期望垂直视场（度） */
  vFov?: number
  /** 南向地平线在画面中的纵向位置（0=顶部，1=底部） */
  horizon?: number
}

export interface Camera {
  az: number
  alt: number
  width: number
  height: number
  scale: number
  cx: number
  cy: number
  right: Vec3
  up: Vec3
  forward: Vec3
}

export const DEFAULT_CAMERA: Required<CameraOptions> = {
  az: 180,
  alt: 25,
  hFov: 140,
  vFov: 100,
  horizon: 0.72,
}

export interface Projected {
  x: number
  y: number
  /** 是否位于相机前方，可安全绘制 */
  front: boolean
}

export function makeCamera(
  width: number,
  height: number,
  options: CameraOptions = {},
): Camera {
  const opts = { ...DEFAULT_CAMERA, ...options }
  const alt = Math.max(-80, Math.min(80, opts.alt))
  const forward = altAzToVector(alt, opts.az)

  let right = cross(forward, [0, 0, 1] as Vec3)
  if (Math.hypot(right[0], right[1], right[2]) < 1e-6) {
    right = [1, 0, 0]
  }
  right = normalize(right)
  const up = normalize(cross(right, forward))

  const scaleV = height / 2 / Math.tan((opts.vFov * DEG2RAD) / 4)
  // 以垂直视野为准：竖屏手机若取 min(scaleH, scaleV) 会把整片天空压小，
  // 用 scaleV 让天空保持自然比例，横向超出画面即可。
  const scale = scaleV

  const horizonOffset = Math.tan((alt * DEG2RAD) / 2) * scale
  const cy = Math.max(
    height * 0.12,
    Math.min(height * 0.92, height * opts.horizon - horizonOffset),
  )

  return {
    az: opts.az,
    alt,
    width,
    height,
    scale,
    cx: width / 2,
    cy,
    right,
    up,
    forward,
  }
}

/** 立体投影：把本地（东、北、天顶）单位向量投到屏幕坐标。 */
export function projectLocal(v: Vec3, cam: Camera): Projected {
  const cx = dot(v, cam.right)
  const cy = dot(v, cam.up)
  const cz = dot(v, cam.forward)
  const denom = 1 + cz
  const front = cz > -0.25 && denom > 1e-3
  if (!front) {
    return { x: Number.NaN, y: Number.NaN, front: false }
  }
  const inv = cam.scale / denom
  return { x: cam.cx + cx * inv, y: cam.cy - cy * inv, front: true }
}

/** 构造地平线以上的裁剪路径，避免银河等填充渗到地平线以下。 */
export function horizonPath(cam: Camera): Path2D | null {
  const points: { x: number; y: number }[] = []
  for (let az = 0; az <= 360; az += 2) {
    const p = projectLocal(altAzToVector(0, az), cam)
    if (!p.front || !Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      continue
    }
    if (p.x < -cam.width || p.x > cam.width * 2) continue
    if (p.y < -cam.height || p.y > cam.height * 2) continue
    points.push({ x: p.x, y: p.y })
  }
  if (points.length < 2) {
    return null
  }
  points.sort((a, b) => a.x - b.x)

  const margin = Math.max(cam.width, cam.height) * 2
  const left = points[0]
  const right = points[points.length - 1]
  const path = new Path2D()
  path.moveTo(-margin, -margin)
  path.lineTo(cam.width + margin, -margin)
  path.lineTo(cam.width + margin, right.y)
  for (let i = points.length - 1; i >= 0; i--) {
    path.lineTo(points[i].x, points[i].y)
  }
  path.lineTo(-margin, left.y)
  path.closePath()
  return path
}
