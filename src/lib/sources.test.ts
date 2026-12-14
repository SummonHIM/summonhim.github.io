import { describe, expect, it } from 'vitest'
import { sources } from './sources'

describe('sources', () => {
  it('credits the projects the site actually depends on', () => {
    const names = sources.map((source) => source.name)
    expect(names).toContain('Astro')
    expect(names).toContain('Astronomy Engine')
    // BSD-3-Clause 要求保留出处，删掉这条就是许可证问题。
    expect(names).toContain('d3-celestial')
    expect(names).toContain('Hipparcos / XHIP 星表')
  })

  it('keeps names unique', () => {
    const names = sources.map((source) => source.name)
    expect(new Set(names).size).toBe(names.length)
  })

  it('fills every field so the licences page never renders a blank row', () => {
    for (const source of sources) {
      expect(source.name.trim().length, source.name).toBeGreaterThan(0)
      expect(source.license.trim().length, source.name).toBeGreaterThan(0)
      expect(source.note.trim().length, source.name).toBeGreaterThan(0)
      expect(source.note.endsWith('。'), `${source.name} 的说明少了句号`).toBe(
        true,
      )
    }
  })

  it('links to https URLs that parse', () => {
    for (const source of sources) {
      for (const url of [source.href, source.licenseUrl]) {
        expect(url, source.name).toMatch(/^https:\/\//)
        expect(() => new URL(url)).not.toThrow()
      }
    }
  })
})
