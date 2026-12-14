import { describe, expect, it } from 'vitest'
import { availabilityLevel, availabilityNote, links } from './links'
import { icons } from './icons'

const AVAILABILITIES = ['经常', '偶尔', '不经常']

describe('links', () => {
  it('lists the contact channels the page expects, in order', () => {
    expect(links.map((link) => link.label)).toEqual([
      '邮箱',
      'QQ',
      'Steam',
      '微信',
      'Telegram',
      'BiliBili',
      'Twitter',
      'GitHub',
    ])
  })

  it('keeps every label unique and every value non-empty', () => {
    const labels = links.map((link) => link.label)
    expect(new Set(labels).size).toBe(labels.length)
    for (const link of links) {
      expect(link.label.trim().length, link.label).toBeGreaterThan(0)
      expect(link.value.trim().length, link.label).toBeGreaterThan(0)
    }
  })

  it('only references icons that exist in the sprite', () => {
    for (const link of links) {
      expect(icons[link.icon], `缺图标 ${link.icon}`).toContain('<svg')
    }
  })

  it('gives every channel a way to be opened', () => {
    for (const link of links) {
      expect(
        Boolean(link.href) || Boolean(link.dialog),
        `${link.label} 既没有链接也没有对话框`,
      ).toBe(true)
    }
  })

  it('uses absolute https links or mailto (never a bare relative path)', () => {
    for (const link of links) {
      if (!link.href) continue
      expect(link.href, link.label).toMatch(/^(https:\/\/|mailto:)/)
      expect(() => new URL(link.href as string)).not.toThrow()
    }
  })

  it('points dialogs at unique ids', () => {
    const dialogs = links
      .map((link) => link.dialog)
      .filter((id): id is string => Boolean(id))
    expect(new Set(dialogs).size).toBe(dialogs.length)
  })

  it('uses only the three known availability buckets', () => {
    for (const link of links) {
      expect(AVAILABILITIES).toContain(link.availability)
    }
  })
})

describe('availability metadata', () => {
  it('maps every bucket to a note and a signal level', () => {
    for (const availability of AVAILABILITIES as (keyof typeof availabilityNote)[]) {
      expect(availabilityNote[availability]).toMatch(/在线$/)
      expect(availabilityLevel[availability]).toBeGreaterThanOrEqual(1)
      expect(availabilityLevel[availability]).toBeLessThanOrEqual(3)
    }
  })

  it('ranks the buckets from most to least online', () => {
    const levels = AVAILABILITIES.map(
      (a) => availabilityLevel[a as keyof typeof availabilityLevel],
    )
    expect(levels).toEqual([3, 2, 1])
  })
})
