import { mix, toHex, toRgb } from './color'

export type Tone = 'base' | 'paper' | 'soft' | 'accent'

interface Swatch {
  color: string
  /** Readable text on this colour. */
  text: string
  /** What buttons fill up with, when small text needs a deeper shade. */
  fill?: string
  /** The gradient used when this colour covers a card or a tile. */
  from: string
  to: string
}

/** A blurred patch of light. Position and size are fractions of the screen. */
export interface Glow {
  tone: Tone
  strength: number
  x: number
  y: number
  size: number
}

type PerSection<T> = [intro: T, github: T, projects: T, skills: T, about: T, contact: T]

export interface Theme {
  name: string
  swatches: Record<Tone, Swatch>
  /** Seams of the ball, sound hole and frets. */
  ink: string
  neck: Tone | 'ink'
  nav: { background: string; text: string }
  ball: [string, string]
  lastBall: [string, string]
  grounds: PerSection<Tone>
  /** What buttons fill up with on hover. */
  fills: PerSection<Tone>
  glows: PerSection<[Glow, Glow]>
  tiles: [Tone, Tone, Tone]
  cards: [Tone, Tone, Tone]
  stairs: [Tone, Tone]
}

const glow = (tone: Tone, strength: number, x: number, y: number, size: number): Glow => ({ tone, strength, x, y, size })

const swatch = (color: string, text: string): Swatch => ({
  color,
  text,
  from: toHex(mix(toRgb(color), [255, 255, 255], 0.2)),
  to: toHex(mix(toRgb(color), [0, 0, 0], 0.1)),
})

/** Midnight Charcoal, Cool Steel Grey and Vibrant Coral Orange. */
const ember: Theme = {
  name: 'Ember',
  swatches: {
    base: { color: '#17191c', text: '#f5f6f7', from: '#4a525b', to: '#1f2226' },
    paper: { color: '#17191c', text: '#f5f6f7', from: '#4a525b', to: '#1f2226' },
    soft: { color: '#929da7', text: '#17191c', from: '#c0c9d0', to: '#7f8b96' },
    accent: { color: '#ff4832', text: '#ffffff', fill: '#d93420', from: '#f04a35', to: '#cf2d19' },
  },
  ink: '#17191c',
  neck: 'soft',
  nav: { background: '#2a2e33', text: '#f5f6f7' },
  ball: ['#ff4832', '#f6402b'],
  lastBall: ['#c3ccd3', '#929da7'],
  grounds: ['base', 'base', 'base', 'base', 'base', 'base'],
  fills: ['accent', 'accent', 'accent', 'accent', 'accent', 'accent'],
  glows: [
    [glow('soft', 0.62, 0.74, 0.36, 0.5), glow('accent', 1, 1.02, 1.08, 0.62)],
    [glow('soft', 0.5, 0.95, 0.02, 0.5), glow('accent', 0.9, 0.62, 1.22, 0.52)],
    [glow('soft', 0.5, 0.02, 1.02, 0.5), glow('accent', 0.95, 1, -0.06, 0.56)],
    [glow('soft', 0.55, 1, 0.05, 0.5), glow('accent', 0.95, 0.72, 1.16, 0.62)],
    [glow('soft', 0.66, 0.78, 0.5, 0.5), glow('accent', 0.85, 0.42, 1.28, 0.5)],
    [glow('soft', 0.7, 1.04, -0.04, 0.5), glow('accent', 1, 0.76, 0.6, 0.6)],
  ],
  tiles: ['accent', 'soft', 'base'],
  cards: ['accent', 'soft', 'base'],
  stairs: ['soft', 'accent'],
}

type Colours = Record<Tone, [color: string, text: string]>

/** The brighter themes give every section its own ground colour. */
const bright = (name: string, colours: Colours, rest: Pick<Theme, 'ink' | 'neck' | 'nav' | 'stairs'>): Theme => ({
  name,
  swatches: {
    base: swatch(...colours.base),
    paper: swatch(...colours.paper),
    soft: swatch(...colours.soft),
    accent: swatch(...colours.accent),
  },
  ball: ['#f7892b', '#ee7a1c'],
  lastBall: [colours.paper[0], colours.soft[0]],
  grounds: ['base', 'paper', 'soft', 'accent', 'base', 'accent'],
  fills: ['accent', 'accent', 'base', 'paper', 'accent', 'paper'],
  glows: [
    [glow('soft', 0.5, 0.8, 0.2, 0.5), glow('accent', 0.7, 1.05, 1.1, 0.5)],
    [glow('soft', 0.7, 0.95, 0.05, 0.5), glow('soft', 0.6, 0.6, 1.2, 0.5)],
    [glow('accent', 0.55, 1, 0, 0.5), glow('paper', 0.5, 0, 1.05, 0.5)],
    [glow('soft', 0.6, 0.95, 0.05, 0.55), glow('soft', 0.5, 0.7, 1.2, 0.5)],
    [glow('soft', 0.45, 0.8, 0.3, 0.5), glow('accent', 0.7, 0.45, 1.25, 0.45)],
    [glow('soft', 0.7, 0.78, 0.5, 0.6), glow('paper', 0.4, 1.05, 0, 0.45)],
  ],
  tiles: ['accent', 'base', 'paper'],
  cards: ['paper', 'base', 'soft'],
  ...rest,
})

export const themes = {
  ember,
  court: bright(
    'Court',
    {
      base: ['#2346e0', '#ffffff'],
      paper: ['#ffffff', '#14142b'],
      soft: ['#ffb8cf', '#14142b'],
      accent: ['#ff6547', '#14142b'],
    },
    { ink: '#14142b', neck: 'ink', nav: { background: '#14142b', text: '#ffffff' }, stairs: ['base', 'accent'] },
  ),
  table: bright(
    'Card table',
    {
      base: ['#0d5c3f', '#ffffff'],
      paper: ['#ffffff', '#10211a'],
      soft: ['#ffd9a0', '#10211a'],
      accent: ['#c22739', '#ffffff'],
    },
    { ink: '#10211a', neck: 'ink', nav: { background: '#10211a', text: '#ffffff' }, stairs: ['base', 'accent'] },
  ),
  stage: bright(
    'Stage',
    {
      base: ['#3a1454', '#ffffff'],
      paper: ['#1c0b2b', '#fdeffc'],
      soft: ['#ffb37a', '#1c0b2b'],
      accent: ['#ff5c93', '#1c0b2b'],
    },
    { ink: '#1c0b2b', neck: 'soft', nav: { background: '#fdeffc', text: '#1c0b2b' }, stairs: ['soft', 'accent'] },
  ),
} satisfies Record<string, Theme>

export type ThemeKey = keyof typeof themes
export const themeKeys = Object.keys(themes) as ThemeKey[]
