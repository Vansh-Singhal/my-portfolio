// A browser compiles each kind of drawing for the graphics card the first time it is used, which
// can freeze the page for a moment. While the visitor reads the introduction, this draws one of
// everything where it cannot be seen, so that the first scroll is smooth. It goes one step at a
// time, waits for the page to run smoothly before the next, and stops as soon as the visitor moves.

import { SECTION } from '../content/profile'
import type { Theme } from '../theme/themes'
import { MorphRenderer } from './renderer'
import { SECTIONS, type Scene } from './scene'

/** How far into its morph to draw each section. Together these use every kind of drawing. */
const MORPHS = [0, 0.05, 0.5, 0.75, 0.92]
/** The guitar turns into a ball bit by bit, so that one needs a closer look. */
const LAST_MORPHS = [0, 0.05, 0.5, 0.62, 0.65, 0.7, 0.8, 0.92]
/** Take the next step after this many frames in a row that were on time. */
const CALM_FRAMES = 4
const ON_TIME = 34
/** Long enough for a video to start playing. */
const VIDEO_PAUSE = 700
const VISITOR_MOVES = ['wheel', 'scroll', 'touchstart', 'pointerdown', 'keydown'] as const

/** Returns how long to wait before the next one, in milliseconds. */
type Step = () => number | void

export function warmUp(scene: Scene, theme: Theme) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { position: 'fixed', top: '0', left: '0', zIndex: '-1' })
  document.body.prepend(canvas)
  const renderer = new MorphRenderer(canvas)
  renderer.setScene(scene, theme)

  const frames = document.querySelectorAll<HTMLElement>('main > section > div')
  let copy: HTMLElement | null = null
  const steps: Step[] = []
  for (let section = 0; section < SECTIONS; section++) {
    const morphs = section === SECTION.about ? LAST_MORPHS : section === SECTION.contact ? [0] : MORPHS
    for (const morph of morphs) {
      steps.push(() => renderer.draw({ section, morph, repo: 0, now: 0, scroll: 0, reduced: false }))
    }
    const next = frames[section + 1]
    if (!next) continue
    steps.push(() => {
      copy = copyOf(next)
      document.body.append(copy)
      return section + 1 === SECTION.projects ? VIDEO_PAUSE : 0
    })
    steps.push(() => setProgress(copy, 1))
    steps.push(() => copy?.remove())
  }

  let step = 0
  let calm = 0
  let last = performance.now()
  let notBefore = last + 300
  const run = (now: number) => {
    calm = now - last < ON_TIME ? calm + 1 : 0
    last = now
    if (calm >= CALM_FRAMES && now >= notBefore) {
      if (step === steps.length) return stop()
      notBefore = now + (steps[step++]() ?? 0)
      calm = 0
    }
    request = requestAnimationFrame(run)
  }
  let request = requestAnimationFrame(run)

  const stop = () => {
    cancelAnimationFrame(request)
    for (const type of VISITOR_MOVES) window.removeEventListener(type, stop)
    canvas.remove()
    copy?.remove()
  }
  for (const type of VISITOR_MOVES) window.addEventListener(type, stop, { passive: true })
  return stop
}

/** A section's text and cards on top of the page, but too faint for anyone to see. */
function copyOf(frame: HTMLElement) {
  const holder = document.createElement('div')
  holder.inert = true
  Object.assign(holder.style, { position: 'fixed', inset: '0', pointerEvents: 'none' })
  holder.append(frame.cloneNode(true))
  for (const element of holder.querySelectorAll('[id]')) element.removeAttribute('id')
  // one video in a browser frame and one in a phone frame are enough
  const videos = [...holder.querySelectorAll('video')]
  const samples = [videos[0], videos.at(-1)]
  for (const video of videos) {
    video.muted = true
    if (samples.includes(video)) video.play().catch(() => {})
    else video.removeAttribute('src')
  }
  setProgress(holder, 0.7)
  return holder
}

function setProgress(holder: HTMLElement | null, enter: number) {
  const frame = holder?.firstElementChild as HTMLElement | null | undefined
  if (!frame) return
  frame.style.opacity = '1'
  frame.style.setProperty('--enter', String(enter))
  const drawing = frame.firstElementChild as HTMLElement
  // the same layers that fade in on the real page, or the browser would compile something else
  for (const layer of [drawing, frame.lastElementChild as HTMLElement]) layer.style.opacity = '0.004'
}
