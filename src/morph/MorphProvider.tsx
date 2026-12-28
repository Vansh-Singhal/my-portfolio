// Owns the canvas, the scroll position and the layout. Everything that moves with scrolling
// reads "position" from here instead of listening to the scroll itself.

import { useAnimationFrame, useMotionValue } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useMediaQuery, useReducedMotion } from '../hooks/useMediaQuery'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { useTheme } from '../theme/ThemeContext'
import { TOUCH } from './device'
import { MorphContext } from './MorphContext'
import { readProgress, repoTop, sectionTop } from './progress'
import { grainImage, MorphRenderer } from './renderer'
import { buildScene, SECTIONS, type Viewport } from './scene'
import { warmUp } from './warmUp'

/** Keep this in step with the "stack" variant in index.css. */
const STACKED = '(max-aspect-ratio: 21/20), (max-width: 899px) and (max-aspect-ratio: 3/2)'

/** On phones the address bar comes and goes. That is not worth a new layout. */
const ADDRESS_BAR = 120

/** With nothing to show but the drifting light, a phone draws this often, in ms. Saves its battery too. */
const IDLE_FRAME = 50

const windowSize = () => ({ width: document.documentElement.clientWidth, height: window.innerHeight })

export function MorphProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme()
  const reduced = useReducedMotion()
  const stacked = useMediaQuery(STACKED)
  const scroll = useSmoothScroll(reduced)

  const position = useMotionValue(0)
  const [repo, setRepo] = useState(0)
  const [measured, setMeasured] = useState<Omit<Viewport, 'stacked'>>(() => ({
    ...windowSize(),
    textBottoms: Array(SECTIONS).fill(0),
  }))

  const canvas = useRef<HTMLCanvasElement>(null)
  const backgroundCanvas = useRef<HTMLCanvasElement>(null)
  const grain = useRef<HTMLDivElement>(null)
  const renderer = useRef<MorphRenderer | null>(null)
  const texts = useRef<(HTMLElement | null)[]>([])
  const held = useRef(false)
  const now = useRef(0)
  const drawnAt = useRef(0)
  const lastScroll = useRef({ y: 0, height: measured.height })

  const scene = useMemo(() => buildScene({ ...measured, stacked }, theme), [measured, stacked, theme])
  const { height } = measured

  /* ---------- layout ---------- */

  useLayoutEffect(() => {
    const measure = () =>
      setMeasured((before) => {
        const { width, height } = windowSize()
        const onlyAddressBar =
          width === before.width &&
          Math.abs(height - before.height) < ADDRESS_BAR &&
          window.matchMedia('(pointer: coarse)').matches
        return {
          width,
          height: onlyAddressBar ? before.height : height,
          textBottoms: Array.from({ length: SECTIONS }, (_, i) => {
            const text = texts.current[i]
            return text ? text.offsetTop + text.offsetHeight : 0
          }),
        }
      })
    measure()
    document.fonts.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [stacked])

  // section heights follow the window, so stay at the same place in the story
  useLayoutEffect(() => {
    const before = lastScroll.current
    if (before.height === height) return
    scroll.scrollTo((before.y * height) / before.height, { instant: true })
    lastScroll.current = { y: window.scrollY, height }
  }, [height, scroll])

  /* ---------- drawing ---------- */

  const draw = useCallback(() => {
    const y = window.scrollY
    const progress = readProgress(y, height, reduced)
    lastScroll.current = { y, height }
    position.set(progress.section + progress.morph)
    setRepo(progress.repo)
    renderer.current?.draw({ ...progress, now: now.current, scroll: y, reduced })
    return progress
  }, [height, position, reduced])

  useLayoutEffect(() => {
    if (!canvas.current || !backgroundCanvas.current) return
    renderer.current ??= new MorphRenderer(canvas.current, backgroundCanvas.current)
    renderer.current.setScene(scene, theme)
    draw()
  }, [scene, theme, draw])

  const firstLook = useRef({ scene, theme })
  useEffect(() => warmUp(firstLook.current.scene, firstLook.current.theme), [])

  useEffect(() => {
    // one more see-through layer over the whole screen is too much to ask of a phone
    if (grain.current && !TOUCH) grain.current.style.backgroundImage = grainImage()
  }, [])

  useAnimationFrame((time) => {
    now.current = time
    if (held.current) return
    scroll.frame(time)
    const idle = TOUCH && window.scrollY === lastScroll.current.y && !renderer.current?.busy
    const skip = idle && time - drawnAt.current < IDLE_FRAME
    if (!skip) drawnAt.current = time
    const progress = skip ? readProgress(window.scrollY, height, reduced) : draw()
    if (!reduced) scroll.settle(time, progress, height)
  })

  /* ---------- pointer ---------- */

  useEffect(() => {
    const move = (e: PointerEvent) => renderer.current?.movePointer(e.clientX, e.clientY)
    const leave = () => renderer.current?.releasePointer()
    const up = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') leave()
    }
    const down = (e: PointerEvent) => {
      if (held.current || (e.target as Element).closest('a, button')) return
      renderer.current?.tap(e.clientX, e.clientY)
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  const state = useMemo(
    () => ({
      scene,
      position,
      repo,
      reduced,
      registerText: (section: number, element: HTMLElement | null) => {
        texts.current[section] = element
      },
      scrollToSection: (section: number, instant = false) =>
        // a few pixels in, so that rounding never leaves it on the edge of the previous morph
        scroll.scrollTo(sectionTop(section, height) + (section ? 2 : 0), { instant }),
      scrollToRepo: (index: number) => scroll.scrollTo(repoTop(index, height)),
      isResting: (section: number) => {
        const progress = readProgress(window.scrollY, height, reduced)
        return progress.section === section && progress.morph === 0
      },
      hold: (value: boolean) => {
        held.current = value
        scroll.lock(value)
        if (!value) draw()
      },
    }),
    [scene, position, repo, reduced, scroll, height, draw],
  )

  return (
    <MorphContext value={state}>
      <canvas ref={backgroundCanvas} aria-hidden="true" className="fixed inset-0 h-full w-full" />
      <div ref={grain} aria-hidden="true" className="pointer-events-none fixed inset-0 opacity-5" />
      <canvas ref={canvas} aria-hidden="true" className="fixed top-0 left-0" />
      {children}
    </MorphContext>
  )
}
