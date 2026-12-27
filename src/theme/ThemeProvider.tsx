import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useReducedMotion } from '../hooks/useMediaQuery'
import { ThemeContext } from './ThemeContext'
import { themes, type ThemeKey } from './themes'

const STORAGE_KEY = 'theme'

function savedTheme(): ThemeKey {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && saved in themes) return saved as ThemeKey
  } catch {
    // storage can be blocked; the default is fine
  }
  return 'ember'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  const [themeKey, setThemeKey] = useState(savedTheme)
  const theme = themes[themeKey]

  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--page', theme.swatches.base.color)
    root.style.setProperty('--ink', theme.ink)
    root.style.setProperty('--nav', theme.nav.background)
    root.style.setProperty('--on-nav', theme.nav.text)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.swatches.base.color)
  }, [theme])

  const setTheme = useCallback(
    (key: ThemeKey, { x, y }: { x: number; y: number }) => {
      try {
        localStorage.setItem(STORAGE_KEY, key)
      } catch {
        // not remembered, but it still changes
      }
      if (reduced || !document.startViewTransition) return setThemeKey(key)
      const transition = document.startViewTransition(() => flushSync(() => setThemeKey(key)))
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      transition.ready
        .then(() =>
          document.documentElement.animate(
            { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 750, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
          ),
        )
        .catch(() => {}) // skipped when the tab is hidden or another transition starts
    },
    [reduced],
  )

  const state = useMemo(() => ({ theme, themeKey, setTheme }), [theme, themeKey, setTheme])
  return <ThemeContext value={state}>{children}</ThemeContext>
}
