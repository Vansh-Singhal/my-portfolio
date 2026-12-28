// Draws the eight pieces. Called once per frame with the scroll progress.

import { SECTION } from '../content/profile'
import { css, mix, type RGB } from '../theme/color'
import type { Theme } from '../theme/themes'
import { Background } from './background'
import { TOUCH } from './device'
import { centreOf, clamp, ease, lerp, rect, type Point, type Shape } from './geometry'
import { sectionTop, type Progress } from './progress'
import { PIECES, SECTIONS, type Ball, type Scene } from './scene'

/** How eagerly the small ball follows the step being read. Higher is quicker. */
const CLIMB = 14

/** How glossy the pieces are at rest in each section. The balls have their own shading. */
const GLOSS = [0, 1, 0, 1, 0.8, 0]

export interface Frame extends Progress {
  now: number
  scroll: number
  reduced: boolean
}

export class MorphRenderer {
  private ctx: CanvasRenderingContext2D
  private background: Background | null
  private skin: CanvasPattern | null
  private scene: Scene | null = null
  private theme: Theme | null = null
  private pointer = { x: -999, y: -999, on: false }
  /** Each piece of the ball is on a spring, so the pointer can push it. */
  private springs = Array.from({ length: PIECES }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }))
  private strings = [0, 0, 0, 0, 0, 0]
  private strummed = false
  /** Where the small ball is on the staircase, in steps, how fast it moves, and how high it bounces. */
  private climb = { at: 0, speed: 0, bounce: 1 }
  private last: Frame | null = null

  constructor(canvas: HTMLCanvasElement, backgroundCanvas?: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('This browser cannot draw on a canvas')
    this.ctx = ctx
    this.background = backgroundCanvas ? new Background(backgroundCanvas) : null
    this.skin = pebbles(ctx)
  }

  setScene(scene: Scene, theme: Theme) {
    const { canvas } = this.ctx
    const { width, height } = scene.viewport
    const density = Math.min(TOUCH ? 1.5 : 2, window.devicePixelRatio || 1)
    const w = Math.round(width * density)
    const h = Math.round(height * density)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }
    this.ctx.setTransform(density, 0, 0, density, 0, 0)
    this.scene = scene
    this.theme = theme
  }

  /* ---------- the pointer: it moves the ball and the strings, nothing else ---------- */

  movePointer(x: number, y: number) {
    const before = this.pointer.y
    this.pointer = { x, y, on: true }
    const { scene, last } = this
    if (!scene || !last || last.reduced || last.section !== SECTION.about || last.morph > 0.2) return
    const { stringsFrom, stringsTo, y: middle, gap } = scene.guitar
    if (x < stringsFrom || x > stringsTo || Math.abs(before - y) > 200) return
    for (let k = 0; k < 6; k++) {
      const stringY = middle + (k - 2.5) * gap
      if ((before - stringY) * (y - stringY) <= 0) {
        this.strings[k] = Math.min(13, 5 + Math.abs(y - before) * 0.5)
      }
    }
  }

  releasePointer() {
    this.pointer.on = false
  }

  /** A tap breaks the ball apart for a moment, or strums the guitar. */
  tap(x: number, y: number) {
    const { scene, last } = this
    if (!scene || !last || last.reduced) return
    const position = last.section + last.morph
    if (last.section === SECTION.about && last.morph < 0.2) return this.strum()
    const isFirst = position < 0.3
    if (!isFirst && position < SECTION.contact - 0.05) return
    const ball = isFirst ? scene.firstBall : scene.lastBall
    if (Math.hypot(x - ball.x, y - ball.y) > ball.r) return
    scene.arrangements[isFirst ? SECTION.intro : SECTION.contact].shapes.forEach((shape, k) => {
      const [cx, cy] = centreOf(shape)
      const distance = Math.hypot(cx - x, cy - y) || 1
      this.springs[k].vx += ((cx - x) / distance) * 34
      this.springs[k].vy += ((cy - y) / distance) * 34
    })
  }

  private strum() {
    this.strings.forEach((_, i) => setTimeout(() => (this.strings[i] = 9), i * 70))
  }

  /** Something moves by itself: the small ball is hopping, a string rings or a ball panel springs back. */
  get busy() {
    return (
      this.climb.at !== this.last?.repo ||
      this.strings.some((v) => Math.abs(v) > 0.2) ||
      this.springs.some((s) => Math.abs(s.x) + Math.abs(s.y) > 0.1)
    )
  }

  /* ---------- one frame ---------- */

  draw(frame: Frame) {
    const { ctx, scene, theme } = this
    if (!scene || !theme) return
    const elapsed = this.last ? Math.min(0.05, (frame.now - this.last.now) / 1000) : 0
    this.last = frame
    const { section, morph, reduced, now } = frame
    const { width, height, stacked } = scene.viewport
    const next = Math.min(SECTIONS - 1, section + 1)

    ctx.clearRect(0, 0, width, height)
    this.background?.draw({ section, morph, time: reduced ? 0 : now, width, height, stacked }, theme, ctx)
    this.playStrings(section + morph, reduced)

    // the real tiles and cards stand in for the pieces while those sections are at rest
    const covered = morph === 0 && (section === SECTION.projects || section === SECTION.skills)
    if (!covered) {
      const ball = section === SECTION.intro ? scene.firstBall : scene.lastBall
      const ballness = this.ballness(section, morph)
      const guitarness = this.guitarness(section, morph)
      const gloss = lerp(GLOSS[section], GLOSS[next], morph) + Math.sin(Math.PI * morph) * 0.5
      const shading = ballness ? ballShading(ctx, ball) : null
      if (ballness) this.drawShadow(ball, ballness)

      for (let k = 0; k < PIECES; k++) {
        // the neck goes over the body and under the sound hole
        if (k === 1 && guitarness) this.drawNeck(guitarness)
        const { shape, color } = this.piece(k, frame, scene, guitarness)
        trace(ctx, shape)
        ctx.fillStyle = css(color)
        ctx.fill()

        const isString = k > 1 && guitarness > 0.6
        if (gloss > 0.02 && !isString) {
          ctx.globalAlpha = Math.min(1, gloss)
          ctx.fillStyle = glossFor(ctx, shape)
          ctx.fill()
          ctx.globalAlpha = 1
        }
        if (shading) {
          ctx.globalAlpha = ballness
          if (this.skin) {
            ctx.fillStyle = this.skin
            ctx.fill()
          }
          ctx.fillStyle = shading
          ctx.fill()
          ctx.lineWidth = Math.max(4, ball.r * 0.026)
          ctx.lineJoin = 'round'
          ctx.strokeStyle = theme.ink
          ctx.stroke()
          ctx.globalAlpha = 1
        } else if (section === SECTION.projects || (section === SECTION.github && morph > 0.6)) {
          // hides the hairline between the two halves of a wide tile
          ctx.globalAlpha = section === SECTION.github ? (morph - 0.6) / 0.4 : clamp(1 - morph * 3)
          ctx.lineWidth = 1
          ctx.strokeStyle = css(color)
          ctx.stroke()
          ctx.globalAlpha = 1
        }
      }
    }
    this.drawSmallBall(frame, elapsed)
  }

  private ballness(section: number, morph: number) {
    if (section === SECTION.intro) return 1 - ease(clamp(morph / 0.45))
    if (section === SECTION.about) return ease(clamp((morph - 0.6) / 0.4))
    return section === SECTION.contact ? 1 : 0
  }

  private guitarness(section: number, morph: number) {
    if (section === SECTION.skills) return ease(clamp((morph - 0.72) / 0.28))
    return section === SECTION.about ? 1 - ease(clamp(morph * 3.5)) : 0
  }

  /** Where one piece is right now: a curve from its old place, past the midpoint, to its new one. */
  private piece(k: number, frame: Frame, scene: Scene, guitarness: number): { shape: Shape; color: RGB } {
    const { section, morph, reduced, now, scroll } = frame
    const next = Math.min(SECTIONS - 1, section + 1)
    const from = scene.arrangements[section]
    const to = scene.arrangements[next]
    const bend = scene.midpoints[section]?.[k] ?? from.shapes[k]
    const order = section < 3 ? k : PIECES - 1 - k
    const t = reduced ? morph : ease(clamp(morph * 1.1 - order * 0.014))
    const a = (1 - t) * (1 - t)
    const b = 2 * t * (1 - t)
    const c = t * t

    // the balls roll as the page scrolls
    const { height } = scene.viewport
    const rolled = section === SECTION.intro ? scroll : scroll - sectionTop(SECTION.contact, height)
    const spin = reduced ? 0 : Math.sin(now / 1800) * 0.07 + (rolled / height) * 0.9
    const cos = Math.cos(spin)
    const sin = Math.sin(spin)
    const spinAround = (ball: Ball, x: number, y: number): Point => {
      const dx = x - ball.x
      const dy = y - ball.y
      return [ball.x + dx * cos - dy * sin, ball.y + dx * sin + dy * cos]
    }

    const { stringsFrom, stringsTo } = scene.guitar
    const shape = from.shapes[k].map((start, j): Point => {
      let p = start
      let q = to.shapes[k][j]
      if (section === SECTION.intro) p = spinAround(scene.firstBall, p[0], p[1])
      if (section === SECTION.contact) p = spinAround(scene.lastBall, p[0], p[1])
      if (section === SECTION.about) q = spinAround(scene.lastBall, q[0], q[1])
      const x = p[0] * a + bend[j][0] * b + q[0] * c
      let y = p[1] * a + bend[j][1] * b + q[1] * c
      if (guitarness && k > 1) {
        const along = clamp((x - stringsFrom) / (stringsTo - stringsFrom))
        y += this.strings[k - 2] * Math.sin(Math.PI * along) * Math.cos(now / 22 + k) * guitarness
      }
      return [x, y]
    })

    this.push(k, shape, section, morph, reduced, scene.firstBall.r)
    return { shape, color: mix(from.colors[k], to.colors[k], ease(clamp((t - 0.4) / 0.2))) }
  }

  /** Move a ball panel away from the pointer, then let it spring back. */
  private push(k: number, shape: Shape, section: number, morph: number, reduced: boolean, reach: number) {
    const spring = this.springs[k]
    const strength =
      section === SECTION.intro ? 1 - morph : section === SECTION.about ? morph : section === SECTION.contact ? 1 : 0
    const [cx, cy] = centreOf(shape)
    const dx = cx - this.pointer.x
    const dy = cy - this.pointer.y
    const distance = Math.hypot(dx, dy) || 1
    const force =
      reduced || !this.pointer.on ? 0 : Math.max(0, 1 - distance / (reach * 0.95)) * strength * reach * 0.22
    spring.vx = (spring.vx + ((dx / distance) * force - spring.x) * 0.09) * 0.82
    spring.vy = (spring.vy + ((dy / distance) * force - spring.y) * 0.09) * 0.82
    spring.x += spring.vx
    spring.y += spring.vy
    if (Math.abs(spring.x) + Math.abs(spring.y) < 0.01) return
    for (const p of shape) {
      p[0] += spring.x
      p[1] += spring.y
    }
  }

  private playStrings(position: number, reduced: boolean) {
    const distance = Math.abs(position - SECTION.about)
    if (distance < 0.04 && !this.strummed) {
      this.strummed = true
      if (!reduced) this.strum()
    } else if (distance > 0.5) this.strummed = false
    this.strings.forEach((v, k) => (this.strings[k] = v * 0.965))
  }

  private drawShadow(ball: Ball, alpha: number) {
    const { ctx } = this
    const shadow = ctx.createRadialGradient(ball.x, 0, 0, ball.x, 0, ball.r * 0.8)
    shadow.addColorStop(0, '#0009')
    shadow.addColorStop(1, '#0000')
    ctx.save()
    ctx.globalAlpha = alpha * 0.7
    ctx.translate(0, ball.y + ball.r * 1.06)
    ctx.scale(1, 0.09)
    ctx.fillStyle = shadow
    ctx.fillRect(ball.x - ball.r, -ball.r, ball.r * 2, ball.r * 2)
    ctx.restore()
  }

  private drawNeck(alpha: number) {
    const { ctx, scene, theme } = this
    if (!scene || !theme) return
    const { stringsFrom, stringsTo, y, hole, bodyHeight, neckHeight } = scene.guitar
    const neck = theme.neck === 'ink' ? theme.ink : theme.swatches[theme.neck].color
    const frets = theme.neck === 'ink' ? theme.swatches.soft.color : theme.ink
    ctx.globalAlpha = alpha
    ctx.fillStyle = neck
    ctx.fillRect(stringsFrom, y - neckHeight / 2, hole - bodyHeight * 0.4 - stringsFrom, neckHeight)
    if (!scene.viewport.stacked) {
      trace(ctx, rect(stringsFrom - 34, y - neckHeight * 0.74, 64, neckHeight * 1.48, [20, 10, 10, 20]))
      ctx.fill()
    }
    ctx.fillStyle = frets
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(lerp(hole - bodyHeight * 0.52, stringsFrom, i / 6.6), y - neckHeight / 2, 3, neckHeight)
    }
    ctx.fillStyle = theme.ink
    ctx.fillRect(stringsTo - 6, y - neckHeight * 0.62, 16, neckHeight * 1.24)
    ctx.globalAlpha = 1
  }

  /** The small ball hops up the staircase to whichever repo is being read. */
  private drawSmallBall({ section, morph, repo, reduced }: Frame, elapsed: number) {
    const { scene, climb } = this
    if (!scene) return
    // a spring without any bounce: it speeds up and slows down gently, however many steps there are to go
    const behind = climb.at - repo
    const pull = (climb.speed + CLIMB * behind) * elapsed
    const fade = Math.exp(-CLIMB * elapsed)
    climb.at = repo + (behind + pull) * fade
    climb.speed = (climb.speed - CLIMB * pull) * fade
    // running past several steps, it skims them instead of bouncing on each
    climb.bounce += (1 / (1 + (climb.speed / 3) ** 2) - climb.bounce) * (1 - Math.exp(-10 * elapsed))
    if (reduced || (Math.abs(climb.at - repo) < 0.004 && Math.abs(climb.speed) < 0.05)) {
      climb.at = repo
      climb.speed = 0
    }
    let shown = 0
    if (section === SECTION.intro) shown = ease(clamp((morph - 0.86) / 0.14))
    if (section === SECTION.github) shown = 1 - ease(clamp(morph * 5))
    if (!shown) return
    const { landings, ballRadius: r } = scene.stairs
    const step = clamp(Math.floor(climb.at), 0, PIECES - 2)
    const across = climb.at - step
    const from = landings[step]
    const to = landings[step + 1]
    const hop = Math.sin(Math.PI * across) * r * 2.2 * climb.bounce
    // it drops in from above, but not across the text
    const drop = (1 - shown) * scene.viewport.height * (scene.viewport.stacked ? 0.1 : 0.4)
    const x = lerp(from[0], to[0], across)
    const y = lerp(from[1], to[1], across) - hop - drop
    this.ctx.globalAlpha = shown
    this.paintSmallBall(x, y, r, climb.at * 1.6)
    this.ctx.globalAlpha = 1
  }

  private paintSmallBall(x: number, y: number, r: number, angle: number) {
    const { ctx, theme } = this
    if (!theme) return
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, 7)
    ctx.fillStyle = theme.ball[0]
    ctx.fill()
    const light = ctx.createRadialGradient(-r * 0.4, -r * 0.45, 0, 0, 0, r)
    light.addColorStop(0, '#fff9')
    light.addColorStop(0.5, '#fff0')
    light.addColorStop(1, '#0005')
    ctx.fillStyle = light
    ctx.fill()
    ctx.strokeStyle = theme.ink
    ctx.lineWidth = Math.max(1.6, r * 0.1)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.lineTo(0, r)
    ctx.moveTo(-r, 0)
    ctx.lineTo(r, 0)
    for (const side of [-1, 1]) {
      ctx.moveTo(r * 0.7 * side, -r * 0.71)
      ctx.quadraticCurveTo(0, 0, r * 0.7 * side, r * 0.71)
    }
    ctx.stroke()
    ctx.restore()
  }
}

/* ---------- drawing helpers ---------- */

function trace(ctx: CanvasRenderingContext2D, shape: Shape) {
  ctx.beginPath()
  ctx.moveTo(shape[0][0], shape[0][1])
  for (let i = 1; i < shape.length; i++) ctx.lineTo(shape[i][0], shape[i][1])
  ctx.closePath()
}

/** Light at the top left, shade at the bottom, fitted to the shape. */
function glossFor(ctx: CanvasRenderingContext2D, shape: Shape) {
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const [x, y] of shape) {
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x)
    bottom = Math.max(bottom, y)
  }
  const gradient = ctx.createLinearGradient(left, top, lerp(left, right, 0.35), bottom)
  gradient.addColorStop(0, '#ffffff5c')
  gradient.addColorStop(0.4, '#ffffff0a')
  gradient.addColorStop(1, '#00000040')
  return gradient
}

function ballShading(ctx: CanvasRenderingContext2D, { x, y, r }: Ball) {
  const gradient = ctx.createRadialGradient(x - r * 0.38, y - r * 0.46, r * 0.04, x - r * 0.1, y - r * 0.12, r * 1.16)
  gradient.addColorStop(0, '#ffffffa8')
  gradient.addColorStop(0.22, '#ffffff40')
  gradient.addColorStop(0.5, '#ffffff00')
  gradient.addColorStop(0.72, '#00000024')
  gradient.addColorStop(1, '#000000a0')
  return gradient
}

/** The bumpy skin of a basketball. */
function pebbles(ctx: CanvasRenderingContext2D) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 16
  const t = tile.getContext('2d')
  if (!t) return null
  const dot = (x: number, y: number, r: number, color: string) => {
    t.fillStyle = color
    t.beginPath()
    t.arc(x, y, r, 0, 7)
    t.fill()
  }
  for (const at of [4, 12]) {
    dot(at + 0.6, at + 0.8, 2.3, '#0004')
    dot(at - 0.3, at - 0.4, 1.5, '#fff3')
  }
  return ctx.createPattern(tile, 'repeat')
}

/** A single random speckle tile, laid over the page as film grain. */
export function grainImage() {
  const size = 160
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return 'none'
  const image = ctx.createImageData(size, size)
  for (let i = 0; i < image.data.length; i += 4) {
    image.data.fill(Math.random() < 0.5 ? 0 : 255, i, i + 3)
    image.data[i + 3] = Math.random() * 255
  }
  ctx.putImageData(image, 0, 0)
  return `url(${canvas.toDataURL()})`
}
