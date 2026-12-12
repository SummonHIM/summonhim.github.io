// Builds public/og.png: the SummonHIM lockup over a starry night gradient.
// Run once with: node scripts/build-og.mjs
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const LOCKUP =
  'C:/Users/SummonHIM/Standard/Projects/SummonHIM/Icon/lockup/SummonHIM/SummonHIM-lockup-transparent.svg'

const W = 1200
const H = 630

function stars(count) {
  let seed = 20260101
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  const out = []
  for (let i = 0; i < count; i++) {
    const x = rand() * W
    const y = rand() * H * 0.92
    const r = rand() * 1.3 + 0.2
    const o = (rand() * 0.7 + 0.2).toFixed(2)
    const hue = rand() > 0.85 ? '#cfe6ff' : '#ffffff'
    out.push(
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${hue}" opacity="${o}"/>`,
    )
  }
  return out.join('')
}

const background = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#04060b"/>
      <stop offset="0.55" stop-color="#070a12"/>
      <stop offset="1" stop-color="#0a1120"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="1.05" r="0.9">
      <stop offset="0" stop-color="#2b4a78" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#0a1120" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mw" cx="0.3" cy="0.2" r="0.8">
      <stop offset="0" stop-color="#4a5f8a" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#0a1120" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <ellipse cx="360" cy="180" rx="520" ry="260" fill="url(#mw)"/>
  ${stars(420)}
</svg>`

const backgroundPng = await sharp(Buffer.from(background))
  .resize(W, H)
  .png()
  .toBuffer()

const lockupPng = await sharp(LOCKUP)
  .resize({ width: 780, fit: 'inside' })
  .png()
  .toBuffer()

const meta = await sharp(lockupPng).metadata()
const left = Math.round((W - (meta.width ?? 0)) / 2)
const top = Math.round((H - (meta.height ?? 0)) / 2) - 8

await sharp(backgroundPng)
  .composite([{ input: lockupPng, left, top }])
  .png()
  .toFile(join(ROOT, 'public/og.png'))

console.log('wrote public/og.png')
