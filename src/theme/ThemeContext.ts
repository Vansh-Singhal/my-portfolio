import { createContext, use, type CSSProperties } from 'react'
import type { Theme, ThemeKey, Tone } from './themes'

interface ThemeState {
  theme: Theme
  themeKey: ThemeKey
  /** The new theme opens as a circle from this point on the screen. */
  setTheme: (key: ThemeKey, from: { x: number; y: number }) => void
}

export const ThemeContext = createContext<ThemeState | null>(null)

export function useTheme() {
  const state = use(ThemeContext)
  if (!state) throw new Error('useTheme needs a ThemeProvider above it')
  return state
}

/** Colours for text and buttons on a ground. Tailwind reads them as ground, on-ground, fill and on-fill. */
export const groundStyle = (theme: Theme, ground: Tone, fill: Tone) =>
  ({
    '--ground': theme.swatches[ground].color,
    '--on-ground': theme.swatches[ground].text,
    '--fill': theme.swatches[fill].fill ?? theme.swatches[fill].color,
    '--on-fill': theme.swatches[fill].text,
  }) as CSSProperties

/** The gradient face of a tile or card. Pairs with the "face" class. */
export const faceStyle = (theme: Theme, tone: Tone) =>
  ({
    '--face-from': theme.swatches[tone].from,
    '--face-to': theme.swatches[tone].to,
    '--on-face': theme.swatches[tone].text,
  }) as CSSProperties
