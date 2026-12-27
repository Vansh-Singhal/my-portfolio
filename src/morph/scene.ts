// Works out where everything sits for one screen size and theme: the eight canvas pieces in each
// of the six sections, and the boxes that the real tiles, steps and cards fill once pieces land.

import { projects } from '../content/projects'
import { hands } from '../content/skills'
import { mix, toRgb, type RGB } from '../theme/color'
import type { Theme, Tone } from '../theme/themes'
import {
  allCorners,
  ballPanels,
  centreOf,
  clamp,
  lerp,
  outline,
  rect,
  rotateAndMove,
  shrinkInPlace,
  type Point,
  type Shape,
} from './geometry'

export const PIECES = 8
export const SECTIONS = 6
/** Side by side, but this many pixels high or less, such as a phone held sideways. */
const SHORT = 560

export interface Viewport {
  width: number
  height: number
  /** Text above the drawing, as on phones, instead of beside it. */
  stacked: boolean
  /** Bottom edge of each section's text. Only used when stacked. */
  textBottoms: number[]
}

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface Ball {
  x: number
  y: number
  r: number
}

interface Arrangement {
  shapes: Shape[]
  colors: RGB[]
}

export interface Hand {
  cardWidth: number
  cardHeight: number
  corner: number
  /** Width of the strip that stays visible on a covered card. */
  strip: number
  place: (card: number, picked: number, played: number) => { x: number; y: number; angle: number }
}

export interface Scene {
  viewport: Viewport
  arrangements: Arrangement[]
  /** What each morph bends through, so the halfway view is tidy. */
  midpoints: Shape[][]
  firstBall: Ball
  lastBall: Ball
  stairs: { boxes: Box[]; dates: Point[]; landings: Point[]; ballRadius: number }
  tiles: Box[]
  hand: Hand
  guitar: {
    stringsFrom: number
    stringsTo: number
    y: number
    gap: number
    hole: number
    bodyHeight: number
    neckHeight: number
  }
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export function buildScene(viewport: Viewport, theme: Theme): Scene {
  const { width: W, height: H, stacked, textBottoms } = viewport
  const short = !stacked && H <= SHORT
  const color = (tone: Tone) => toRgb(theme.swatches[tone].color)
  const face = (tone: Tone) => mix(toRgb(theme.swatches[tone].from), toRgb(theme.swatches[tone].to), 0.5)

  /** The part of the screen a section's drawing may use. */
  const area = (section: number): Box => {
    if (short) return { x: W * 0.47, y: H * 0.2, w: W * 0.47, h: H * 0.74 }
    if (!stacked) return { x: W * 0.47, y: H * 0.15, w: W * 0.47, h: H * 0.7 }
    const y = textBottoms[section] + 18
    return { x: 20, y, w: W - 40, h: Math.max(120, H - y - 80) }
  }
  const ballIn = (box: Box, wide: number, high: number, y: number): Ball => ({
    x: stacked ? W / 2 : W * 0.735,
    y: stacked ? box.y + box.h / 2 : H * (short ? 0.59 : y),
    r: stacked ? Math.min(box.w, box.h) / 2 : Math.min(W * wide, H * (short ? 0.37 : high)),
  })

  // Intro: a basketball
  const firstBall = ballIn(area(0), 0.22, 0.38, 0.52)
  const intro: Arrangement = {
    shapes: ballPanels(firstBall.x, firstBall.y, firstBall.r),
    colors: range(PIECES).map((k) => toRgb(theme.ball[k < 4 ? 0 : 1])),
  }

  // GitHub: a staircase, one step for each repo, for a small ball to climb
  const stairArea = area(1)
  const stepWidth = stairArea.w / PIECES
  const ballRadius = clamp(stepWidth * 0.3, 11, 26)
  const floor = stairArea.y + stairArea.h - 24
  const tallest = floor - (stairArea.y + ballRadius * 3.4)
  const shortest = Math.max(0.36 * tallest, Math.min(112, tallest * 0.72))
  const stepBoxes = range(PIECES).map((k): Box => {
    const h = lerp(shortest, tallest, k / (PIECES - 1))
    return { x: stairArea.x + k * stepWidth, y: floor - h, w: stepWidth - (stacked ? 3 : 5), h }
  })
  const github: Arrangement = {
    shapes: stepBoxes.map((b) => rect(b.x, b.y, b.w, b.h, [10, 10, 0, 0])),
    colors: range(PIECES).map((k) => color(theme.stairs[k % 2])),
  }

  // Projects: six tiles. The two wide ones are made of two pieces each.
  const tiles = tileBoxes(W, H, stacked, short)
  const radius = stacked ? 16 : 22
  const whole = (n: number) => rect(tiles[n].x, tiles[n].y, tiles[n].w, tiles[n].h, allCorners(radius))
  const half = (n: number, right: boolean) => {
    const { x, y, w, h } = tiles[n]
    return rect(x + (right ? w / 2 : 0), y, w / 2, h, right ? [0, radius, radius, 0] : [radius, 0, 0, radius])
  }
  // which tile each piece belongs to, ordered so that pieces hardly cross on the way
  const owners = stacked ? [0, 3, 5, 0, 1, 2, 1, 4] : [0, 2, 0, 3, 1, 4, 1, 5]
  const projectTiles: Arrangement = {
    shapes: owners.map((n, k) => (n < 2 ? half(n, owners.indexOf(n) !== k) : whole(n))),
    colors: owners.map((n) => face(theme.tiles[projects[n].tile])),
  }

  // Skills: a fanned hand of eight cards
  const hand = fanOfCards(area(3), H, stacked)
  const skills: Arrangement = {
    shapes: range(PIECES).map((k) => {
      const { x, y, angle } = hand.place(k, -1, -1)
      const { cardWidth: w, cardHeight: h, corner } = hand
      return rotateAndMove(rect(-w / 2, -h / 2, w, h, allCorners(corner)), angle, x, y)
    }),
    colors: range(PIECES).map((k) => face(theme.cards[k % 3])),
  }

  // About: a guitar. Body, sound hole and six strings.
  const guitarArea = area(4)
  const bodyHeight = Math.min(guitarArea.h / 2, H * 0.34)
  const bodyWidth = Math.min(bodyHeight * 1.42, guitarArea.w * (stacked ? 0.42 : 0.4))
  const bodyX = stacked ? W - bodyWidth - 14 : W * 0.94 - bodyWidth
  const gap = bodyHeight * 0.095
  const guitar: Scene['guitar'] = {
    stringsFrom: stacked ? -20 : W * 0.47,
    stringsTo: bodyX + bodyWidth * 0.56,
    y: guitarArea.y + guitarArea.h / 2,
    gap,
    hole: bodyX - bodyWidth * 0.2,
    bodyHeight,
    neckHeight: gap * 7.4,
  }
  const about: Arrangement = {
    shapes: [
      outline(bodyX, guitar.y, (a) => {
        const u = Math.cos(a)
        const waist = 1 - 0.25 * Math.exp(-(((u + 0.1) / 0.3) ** 2))
        return [bodyWidth * u, bodyHeight * Math.sin(a) * (0.86 + 0.14 * u) * waist]
      }),
      outline(guitar.hole, guitar.y, (a) => [bodyHeight * 0.33 * Math.cos(a), bodyHeight * 0.33 * Math.sin(a)]),
      ...range(6).map((i) => {
        const thickness = 1.8 + i * 0.7
        const y = guitar.y + (i - 2.5) * gap - thickness / 2
        return rect(guitar.stringsFrom, y, guitar.stringsTo - guitar.stringsFrom, thickness)
      }),
    ],
    colors: [color('accent'), toRgb(theme.ink), ...range(6).map((): RGB => [255, 255, 255])],
  }

  // Contact: the ball again
  const lastBall = ballIn(area(5), 0.24, 0.41, 0.54)
  const contact: Arrangement = {
    shapes: ballPanels(lastBall.x, lastBall.y, lastBall.r),
    colors: [0, 1, 1, 0, 0, 1, 1, 0].map((q) => toRgb(theme.lastBall[q])),
  }

  const skillArea = area(3)
  const columnHeight = stairArea.h * (stacked ? 0.8 : 0.72)
  // on phones the tiles shrink and grow where they are, so nothing has to cross
  const smallTiles = projectTiles.shapes.map((s) => shrinkInPlace(s, 0.74))
  const midpoints = [
    columns(centred(stairArea, columnHeight)),
    stacked ? smallTiles : columns({ x: W * 0.2, y: H * 0.22, w: W * 0.72, h: H * 0.6 }),
    stacked
      ? smallTiles
      : columns(centred({ ...skillArea, x: skillArea.x - W * 0.08, w: skillArea.w + W * 0.08 }, skillArea.h * 0.8)),
    rows(centred({ ...guitarArea, x: guitarArea.x + guitarArea.w * 0.12, w: guitarArea.w * 0.76 }, guitarArea.h * 0.8)),
    contact.shapes.map((s) => burstFrom(s, lastBall)),
  ]

  return {
    viewport,
    arrangements: [intro, github, projectTiles, skills, about, contact],
    midpoints,
    firstBall,
    lastBall,
    stairs: {
      boxes: stepBoxes,
      dates: stepBoxes.map((b) => [b.x + stepWidth / 2, floor + 14]),
      landings: stepBoxes.map((b) => [b.x + stepWidth / 2 - 2, b.y - ballRadius]),
      ballRadius,
    },
    tiles,
    hand,
    guitar,
  }
}

function tileBoxes(W: number, H: number, stacked: boolean, short: boolean): Box[] {
  const gap = stacked ? 8 : short ? 10 : 14
  const x = stacked ? 14 : W * 0.06
  const y = stacked ? 76 : short ? 116 : 158
  const w = W - 2 * x
  const h = H - (stacked ? 78 : short ? 12 : 26) - y
  const box = (bx: number, by: number, bw: number, bh: number): Box => ({ x: x + bx, y: y + by, w: bw, h: bh })

  if (stacked) {
    const row = (h - 3 * gap) / 4.25
    const col = (w - gap) / 2
    const first = row * 1.25
    return [
      box(0, 0, w, first),
      box(col + gap, first + gap, col, row),
      box(col + gap, first + row + 2 * gap, col, row),
      box(0, first + 2 * row + 3 * gap, col, row),
      box(col + gap, first + 2 * row + 3 * gap, col, row),
      box(0, first + gap, col, 2 * row + gap),
    ]
  }
  const tall = Math.min(w * 0.215, h * 0.5)
  const rest = w - tall - gap
  const top = (h - gap) * 0.56
  const bottom = h - gap - top
  const wide = (rest - gap) / 2
  const small = (rest - 2 * gap) / 3
  return [
    box(0, 0, wide, top),
    box(wide + gap, 0, wide, top),
    box(0, top + gap, small, bottom),
    box(small + gap, top + gap, small, bottom),
    box(2 * (small + gap), top + gap, small, bottom),
    box(rest + gap, 0, tall, h),
  ]
}

function fanOfCards(area: Box, H: number, stacked: boolean): Hand {
  const spread = stacked ? 0.33 : 0.42
  const w = Math.min(area.w * (stacked ? 0.28 : 0.29), 235, area.h * 0.5)
  const h = w * 1.45
  const radius = (area.w / 2 - (w / 2) * Math.cos(spread) - (h / 2) * Math.sin(spread)) / Math.sin(spread)
  const drop = radius * (1 - Math.cos(spread))
  const lift = h * 0.15
  const centreX = area.x + area.w / 2
  const baseY = area.y + Math.max(lift, (area.h - h - drop + lift) / 2) + h / 2
  // the fan opens this many extra places after the picked card, so its neighbour stays readable
  const opening = stacked ? 3.2 : 2.2

  return {
    cardWidth: w,
    cardHeight: h,
    corner: w * 0.09,
    strip: Math.min(((radius * spread * 2) / (PIECES - 1 + opening)) * 0.98, w * 0.36),
    place(card, picked, played) {
      const set = played < 0 ? [] : hands[played].cards
      const seat = set.indexOf(card)
      if (seat >= 0) {
        const q = seat - (set.length - 1) / 2
        return stacked
          ? { x: centreX + q * w * 1.08, y: baseY - h * 0.1, angle: q * 0.05 }
          : { x: centreX + q * w * 1.12, y: Math.max(h * 0.5 + 84, baseY - h * 0.5) + Math.abs(q) * 8, angle: q * 0.06 }
      }
      const opens = picked >= 0 && picked < PIECES - 1
      const places = PIECES - 1 + (opens ? opening : 0)
      const angle = (((card + (opens && card > picked ? opening : 0)) / places) * 2 - 1) * spread
      let down = 0
      if (played >= 0) down = stacked ? h * 0.34 : Math.min(h * 0.5, H - baseY - h * 0.42 - drop * 0.4)
      const up = card === picked ? lift : 0
      return {
        x: centreX + radius * Math.sin(angle) + up * Math.sin(angle),
        y: baseY + radius * (1 - Math.cos(angle)) + down - up * Math.cos(angle),
        angle,
      }
    },
  }
}

const centred = (box: Box, h: number): Box => ({ ...box, y: box.y + (box.h - h) / 2, h })

const columns = ({ x, y, w, h }: Box): Shape[] =>
  range(PIECES).map((k) => {
    const place = w / PIECES
    const width = place * 0.62
    const height = h * (0.62 + 0.38 * Math.sin(((k + 0.5) / PIECES) * Math.PI))
    return rect(x + k * place + (place - width) / 2, y + (h - height) / 2, width, height, allCorners(width / 2))
  })

const rows = ({ x, y, w, h }: Box): Shape[] =>
  range(PIECES).map((k) => {
    const place = h / PIECES
    const height = place * 0.6
    return rect(x, y + k * place + (place - height) / 2, w, height, allCorners(height / 2))
  })

function burstFrom(shape: Shape, ball: Ball): Shape {
  const [cx, cy] = centreOf(shape)
  const dx = (cx - ball.x) * 0.42
  const dy = (cy - ball.y) * 0.42
  return shape.map(([x, y]) => [ball.x + (x - ball.x) * 0.62 + dx, ball.y + (y - ball.y) * 0.62 + dy])
}
