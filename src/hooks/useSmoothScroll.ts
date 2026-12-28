import Lenis from 'lenis'
import { useEffect, useMemo, useRef } from 'react'
import { SECTION } from '../content/profile'
import { TOUCH } from '../morph/device'
import { MORPH, sectionTop, type Progress } from '../morph/progress'

/** When a stop counts as a stop, and how long finishing a morph takes. A finger expects a quicker answer. */
const SETTLE = TOUCH ? { still: 1.5, wait: 70, least: 0.25, most: 0.4 } : { still: 0.6, wait: 150, least: 0.35, most: 0.75 }

/** How much of the way the page catches up with the wheel each frame. The staircase glides longer. */
const CATCH_UP = 0.11
const CATCH_UP_STAIRS = 0.075

const slowDown = (power: number) => (t: number) => 1 - Math.pow(1 - t, power)

/** Lenis scrolling, plus "settling": if scrolling stops halfway through a morph, finish it. */
export function useSmoothScroll(reduced: boolean) {
  const lenis = useRef<Lenis | null>(null)
  const rest = useRef({ y: -1, since: 0, direction: 1, touching: false })

  useEffect(() => {
    if (reduced) return
    const instance = new Lenis({ lerp: CATCH_UP })
    lenis.current = instance
    return () => {
      instance.destroy()
      lenis.current = null
    }
  }, [reduced])

  useEffect(() => {
    const down = () => (rest.current.touching = true)
    const up = () => {
      rest.current.touching = false
      rest.current.since = Infinity
    }
    window.addEventListener('touchstart', down, { passive: true })
    window.addEventListener('touchend', up, { passive: true })
    window.addEventListener('touchcancel', up, { passive: true })
    return () => {
      window.removeEventListener('touchstart', down)
      window.removeEventListener('touchend', up)
      window.removeEventListener('touchcancel', up)
    }
  }, [])

  return useMemo(
    () => ({
      scrollTo(top: number, options: { instant?: boolean; duration?: number } = {}) {
        const { instant = false, duration = 1.5 } = options
        if (!lenis.current) window.scrollTo({ top, behavior: 'instant' })
        else if (instant) lenis.current.scrollTo(top, { immediate: true, force: true })
        else lenis.current.scrollTo(top, { duration, easing: slowDown(3.2) })
      },

      /** Stop and start the page's own scrolling, for when a project page is on top. */
      lock(locked: boolean) {
        document.documentElement.style.overflow = locked ? 'hidden' : ''
        if (locked) lenis.current?.stop()
        else lenis.current?.start()
      },

      frame(now: number) {
        lenis.current?.raf(now)
      },

      settle(now: number, { section, morph }: Progress, height: number) {
        const r = rest.current
        const y = window.scrollY
        if (lenis.current) {
          lenis.current.options.lerp = section === SECTION.github && morph === 0 ? CATCH_UP_STAIRS : CATCH_UP
        }
        if (r.since === Infinity) r.since = now
        // on a touch screen only our own scrolling is smooth, so let it finish
        if (TOUCH && lenis.current?.isScrolling === 'smooth') {
          Object.assign(r, { y, since: now })
          return
        }
        if (Math.abs(y - r.y) > SETTLE.still) {
          if (r.y >= 0) r.direction = y > r.y ? 1 : -1
          r.y = y
          r.since = now
          return
        }
        if (r.touching || now - r.since < SETTLE.wait || morph <= 0 || morph >= 1) return
        const forward = r.direction > 0 ? morph > 0.12 : morph > 0.88
        const end = sectionTop(section + 1, height)
        const target = forward ? end : end - MORPH * height
        // browsers round scroll positions, so this close is there
        if (Math.abs(target - y) < 1.5) return
        r.since = now + 400
        lenis.current?.scrollTo(target, {
          duration: SETTLE.least + (SETTLE.most * Math.abs(target - y)) / (MORPH * height),
          easing: slowDown(3),
        })
      },
    }),
    [],
  )
}

export type SmoothScroll = ReturnType<typeof useSmoothScroll>
