import { motion, useMotionValueEvent, useTransform } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'
import { navItems } from '../content/profile'
import { useMorph } from '../morph/MorphContext'
import { clamp, ease, lerp } from '../morph/geometry'

const currentItem = (position: number) => (position < 0.7 ? -1 : Math.round(position - 1))

export function Nav({ inert }: { inert: boolean }) {
  const { scene, position, scrollToSection } = useMorph()
  const list = useRef<HTMLElement>(null)
  const boxes = useRef<{ x: number; width: number }[]>([])
  const [current, setCurrent] = useState(() => currentItem(position.get()))
  useMotionValueEvent(position, 'change', (p) => setCurrent(currentItem(p)))

  // the marker slides with the morph instead of jumping from item to item
  const between = (p: number, pick: (box: { x: number; width: number }) => number) => {
    const last = navItems.length - 1
    const from = clamp(Math.floor(p - 1), 0, last)
    const a = boxes.current[from]
    const b = boxes.current[Math.min(last, from + 1)]
    return a && b ? lerp(pick(a), pick(b), ease(clamp(p - 1 - from))) : 0
  }
  const x = useTransform(position, (p) => between(p, (box) => box.x))
  const width = useTransform(position, (p) => between(p, (box) => box.width))
  const opacity = useTransform(position, (p) => clamp((p - 0.5) * 3))

  useLayoutEffect(() => {
    const buttons = list.current?.querySelectorAll('button') ?? []
    boxes.current = [...buttons].map((b) => ({ x: b.offsetLeft, width: b.offsetWidth }))
    const p = position.get()
    x.set(between(p, (box) => box.x))
    width.set(between(p, (box) => box.width))
  }, [scene.viewport, position, x, width])

  return (
    <nav
      ref={list}
      inert={inert}
      aria-label="Sections"
      className="fixed top-[18px] right-[max(3vw,16px)] isolate z-3 flex rounded-[28px] bg-nav p-[5px] text-sm font-[650] text-on-nav stack:top-auto stack:right-1/2 stack:bottom-3 stack:translate-x-1/2"
    >
      <motion.i
        aria-hidden="true"
        className="absolute top-[5px] left-0 h-11 rounded-[22px] bg-on-nav"
        style={{ x, width, opacity }}
      />
      {navItems.map((item, i) => (
        <button
          key={item.label}
          type="button"
          aria-current={i === current ? 'true' : undefined}
          onClick={() => scrollToSection(item.section)}
          className="relative min-h-11 rounded-[22px] px-[15px] text-white mix-blend-difference transition-colors duration-300 focus-visible:-outline-offset-4 not-aria-[current=true]:hover:bg-white/20 max-[560px]:px-[clamp(7px,2.9vw,14px)] max-[560px]:text-[13px]"
        >
          {item.label}
        </button>
      ))}
    </nav>
  )
}
