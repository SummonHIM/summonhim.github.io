import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { initNavBorder } from './nav'

function setScrollY(value: number): void {
  Object.defineProperty(window, 'scrollY', {
    value,
    configurable: true,
    writable: true,
  })
}

describe('initNavBorder', () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<header class="nav nav--page"></header>'
  })

  afterEach(() => {
    document.body.innerHTML = ''
    setScrollY(0)
  })

  it('does not throw when the page nav is absent', () => {
    document.body.innerHTML = '<header class="nav nav--home"></header>'
    expect(() => initNavBorder()).not.toThrow()
  })

  it('hides the border at the very top', () => {
    setScrollY(0)
    initNavBorder()
    expect(
      document.querySelector('.nav--page')!.classList.contains('scrolled'),
    ).toBe(false)
  })

  it('adds the border once scrolled', () => {
    setScrollY(120)
    initNavBorder()
    expect(
      document.querySelector('.nav--page')!.classList.contains('scrolled'),
    ).toBe(true)
  })

  it('toggles live on scroll', () => {
    setScrollY(0)
    initNavBorder()
    const nav = document.querySelector('.nav--page')!

    setScrollY(300)
    window.dispatchEvent(new Event('scroll'))
    expect(nav.classList.contains('scrolled')).toBe(true)

    setScrollY(0)
    window.dispatchEvent(new Event('scroll'))
    expect(nav.classList.contains('scrolled')).toBe(false)
  })
})
