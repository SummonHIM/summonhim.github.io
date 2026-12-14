import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  applyTheme,
  getStoredMode,
  initThemeToggle,
  resolveTheme,
  THEME_MODES,
} from './theme'

const STORAGE_KEY = 'theme-mode'

interface StubMedia {
  media: MediaQueryList
  setPrefersDark: (value: boolean) => void
  listenerCount: () => number
}

function stubMatchMedia(prefersDark: boolean): StubMedia {
  const listeners = new Set<() => void>()
  const mql = {
    matches: prefersDark,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (_: string, listener: () => void) => {
      listeners.add(listener)
    },
    removeEventListener: (_: string, listener: () => void) => {
      listeners.delete(listener)
    },
  } as unknown as MediaQueryList

  vi.spyOn(window, 'matchMedia').mockImplementation(() => mql)

  return {
    media: mql,
    setPrefersDark: (value: boolean) => {
      Object.defineProperty(mql, 'matches', { value, configurable: true })
      for (const listener of listeners) listener()
    },
    listenerCount: () => listeners.size,
  }
}

function mountToggle(): HTMLButtonElement {
  document.body.innerHTML = '<button id="theme-toggle" type="button"></button>'
  return document.getElementById('theme-toggle') as HTMLButtonElement
}

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  delete document.documentElement.dataset.themeMode
})

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('resolveTheme', () => {
  it('follows the system preference only when asked to', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })
})

describe('getStoredMode', () => {
  it('defaults to system with nothing stored', () => {
    expect(getStoredMode()).toBe('system')
  })

  it('reads back each stored mode', () => {
    for (const mode of THEME_MODES) {
      localStorage.setItem(STORAGE_KEY, mode)
      expect(getStoredMode()).toBe(mode)
    }
  })

  it('ignores an unknown stored value', () => {
    localStorage.setItem(STORAGE_KEY, 'banana')
    expect(getStoredMode()).toBe('system')
  })

  it('survives a storage access error (private mode, blocked cookies)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(getStoredMode()).toBe('system')
  })
})

describe('applyTheme', () => {
  it('writes both the resolved theme and the explicit mode', () => {
    applyTheme('system', true)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.dataset.themeMode).toBe('system')
  })

  it('persists the chosen mode', () => {
    applyTheme('light', true)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('does not break when storage refuses the write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    expect(() => applyTheme('dark', false)).not.toThrow()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})

describe('initThemeToggle', () => {
  it('does nothing when the page has no toggle', () => {
    stubMatchMedia(false)
    document.body.innerHTML = ''
    expect(() => initThemeToggle()).not.toThrow()
  })

  it('reflects the stored mode on first paint', () => {
    const media = stubMatchMedia(true)
    localStorage.setItem(STORAGE_KEY, 'light')
    const button = mountToggle()

    initThemeToggle()

    expect(button.dataset.mode).toBe('light')
    expect(button.getAttribute('aria-label')).toBe('主题：浅色（点击切换）')
    expect(button.getAttribute('title')).toBe('主题：浅色')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(media.listenerCount()).toBe(1)
  })

  it('cycles system → light → dark → system on click', () => {
    stubMatchMedia(false)
    const button = mountToggle()
    initThemeToggle()

    const seen: (string | undefined)[] = [button.dataset.mode]
    for (let i = 0; i < 3; i++) {
      button.click()
      seen.push(button.dataset.mode)
    }

    expect(seen).toEqual(['system', 'light', 'dark', 'system'])
    expect(localStorage.getItem(STORAGE_KEY)).toBe('system')
  })

  it('follows system changes only while in system mode', () => {
    const media = stubMatchMedia(false)
    const button = mountToggle()
    initThemeToggle()

    expect(document.documentElement.dataset.theme).toBe('light')

    media.setPrefersDark(true)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(button.dataset.mode).toBe('system')

    button.click() // → light
    media.setPrefersDark(false)
    media.setPrefersDark(true)
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(button.dataset.mode).toBe('light')
  })
})
