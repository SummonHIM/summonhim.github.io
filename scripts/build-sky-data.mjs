// Generates trimmed sky data for the homepage from the open d3-celestial
// datasets (BSD-3-Clause). Run with: npm run sky:data
//
// Outputs to public/sky:
//   stars.json          brightest stars down to mag 6 (Hipparcos / XHIP)
//   constellations.json curated zodiac + famous constellations (Chinese labels)
//   milkyway.json       milky-way outline bands
import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, '..', 'public', 'sky')

const SOURCES = [
  'https://cdn.jsdelivr.net/gh/ofrohn/d3-celestial@master/data',
  'https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data',
]

// Curated set: 12 zodiac + famous constellations, with simplified Chinese names.
const CURATED = {
  Ari: '白羊座',
  Tau: '金牛座',
  Gem: '双子座',
  Cnc: '巨蟹座',
  Leo: '狮子座',
  Vir: '处女座',
  Lib: '天秤座',
  Sco: '天蝎座',
  Sgr: '人马座',
  Cap: '摩羯座',
  Aqr: '水瓶座',
  Psc: '双鱼座',
  Ori: '猎户座',
  UMa: '大熊座',
  Cas: '仙后座',
  Cyg: '天鹅座',
  Lyr: '天琴座',
  Aql: '天鹰座',
  Boo: '牧夫座',
  CMa: '大犬座',
  CMi: '小犬座',
  Aur: '御夫座',
  Per: '英仙座',
  And: '仙女座',
  Peg: '飞马座',
  Cru: '南十字座',
  Cen: '半人马座',
}

const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d

async function fetchJson(file) {
  let lastError
  for (const base of SOURCES) {
    try {
      const res = await fetch(`${base}/${file}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (err) {
      lastError = err
    }
  }
  throw new Error(`Failed to fetch ${file}: ${lastError}`)
}

async function buildStars() {
  const data = await fetchJson('stars.6.json')
  const stars = data.features.map((f) => {
    const [ra, dec] = f.geometry.coordinates
    const mag = f.properties.mag
    const bv = Number.parseFloat(f.properties.bv)
    return [
      round(ra, 2),
      round(dec, 2),
      round(mag, 2),
      round(Number.isFinite(bv) ? bv : 0.6, 2),
    ]
  })
  return { epoch: 'J2000', stars }
}

async function buildConstellations() {
  const [linesData, metaData] = await Promise.all([
    fetchJson('constellations.lines.json'),
    fetchJson('constellations.json'),
  ])
  const metaById = new Map(metaData.features.map((f) => [f.id, f]))
  const constellations = []

  for (const [id, zh] of Object.entries(CURATED)) {
    const lineFeature = linesData.features.find((f) => f.id === id)
    const meta = metaById.get(id)
    if (!lineFeature || !meta) {
      console.warn(`skip ${id}: missing source data`)
      continue
    }
    const lines = lineFeature.geometry.coordinates.map((line) =>
      line.map(([ra, dec]) => [round(ra, 2), round(dec, 2)]),
    )
    const [ra, dec] = meta.geometry.coordinates
    constellations.push({
      id,
      zh,
      anchor: [round(ra, 2), round(dec, 2)],
      lines,
    })
  }
  return constellations
}

async function buildMilkyWay() {
  const data = await fetchJson('mw.json')
  const bands = data.features.map((f) => {
    const polys =
      f.geometry.type === 'Polygon'
        ? [f.geometry.coordinates]
        : f.geometry.coordinates
    const rings = []
    for (const poly of polys) {
      for (const ring of poly) {
        // Decimate: the milky way is a soft glow, every 2nd point is plenty.
        const simplified = ring.filter((_, i) => i % 2 === 0)
        if (simplified.length >= 3) {
          rings.push(
            simplified.map(([ra, dec]) => [round(ra, 1), round(dec, 1)]),
          )
        }
      }
    }
    return { weight: Number(f.id.replace(/\D/g, '')) || 1, rings }
  })
  return { bands }
}

const CREDITS = `Sky data credits
================

Star, constellation and Milky Way data are derived from d3-celestial
(https://github.com/ofrohn/d3-celestial, BSD-3-Clause), which compiles:

  - Stars: XHIP, An Extended Hipparcos Compilation (Anderson E., Francis C., 2012)
  - Constellation lines: IAU constellation page, modified by d3-celestial
  - Milky Way outline: Jose R. Vieira, skymap.com

Coordinates are J2000. Data has been trimmed and rounded for this site.
Celestial positions are computed in the browser with Astronomy Engine
(https://github.com/cosinekitty/astronomy, MIT).
`

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  const [stars, constellations, milkyway] = await Promise.all([
    buildStars(),
    buildConstellations(),
    buildMilkyWay(),
  ])
  await writeFile(join(OUT_DIR, 'stars.json'), JSON.stringify(stars))
  await writeFile(
    join(OUT_DIR, 'constellations.json'),
    JSON.stringify(constellations),
  )
  await writeFile(join(OUT_DIR, 'milkyway.json'), JSON.stringify(milkyway))
  await writeFile(join(OUT_DIR, 'CREDITS.txt'), CREDITS)
  console.log(
    `wrote stars=${stars.stars.length} constellations=${constellations.length} bands=${milkyway.bands.length}`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
