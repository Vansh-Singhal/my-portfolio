import { motion, useMotionValueEvent, useTransform, type MotionStyle } from 'motion/react'
import { useCallback, useState, type FocusEvent, type ReactNode } from 'react'
import { useMorph } from '../morph/MorphContext'
import { enterAmount, leaveAmount, LENGTHS, textOpacity } from '../morph/progress'
import { groundStyle, useTheme } from '../theme/ThemeContext'

interface Props {
  section: number
  label: string
  /** Where the text sits when it is beside the drawing. */
  textClass?: string
  /** Real elements that replace the canvas pieces: steps, tiles or cards. */
  drawing?: ReactNode
  children: ReactNode
}

/**
 * One section. The outer element only takes up scrolling distance. Its content stays fixed on
 * the screen and fades in and out as the pieces morph.
 */
export function SectionFrame({ section, label, textClass = '', drawing, children }: Props) {
  const { scene, position, registerText, scrollToSection } = useMorph()
  const { theme } = useTheme()
  const opacity = useTransform(position, (p) => textOpacity(p, section))
  const enter = useTransform(position, (p) => enterAmount(p, section))
  const leave = useTransform(position, (p) => leaveAmount(p, section))

  // only the section you can read may be clicked
  const [live, setLive] = useState(() => opacity.get() > 0.6)
  useMotionValueEvent(opacity, 'change', (v) => setLive(v > 0.6))

  const textRef = useCallback(
    (element: HTMLDivElement | null) => registerText(section, element),
    [registerText, section],
  )

  // moving through the page with the Tab key brings the right section along
  const onFocus = (e: FocusEvent) => {
    if (e.target.matches(':focus-visible') && Math.round(position.get()) !== section) scrollToSection(section)
  }

  const style = {
    ...groundStyle(theme, theme.grounds[section], theme.fills[section]),
    opacity,
    '--enter': enter,
    '--leave': leave,
  } as MotionStyle

  return (
    <section aria-label={label} style={{ height: LENGTHS[section] * scene.viewport.height }} onFocus={onFocus}>
      <motion.div
        data-live={live}
        className="pointer-events-none fixed inset-0 text-on-ground data-[live=true]:[&_:is(a,button)]:pointer-events-auto"
        style={style}
      >
        {drawing}
        <div
          ref={textRef}
          className={`section-text absolute left-[max(6vw,20px)] stack:right-5 stack:w-auto stack:translate-y-0 ${textClass}`}
        >
          {children}
        </div>
      </motion.div>
    </section>
  )
}

/** The usual place for text: in the middle of the left side, or at the top when stacked. */
export const BESIDE =
  'top-1/2 grid -translate-y-[54%] gap-[22px] stack:top-6 stack:gap-3 short:top-[59%] short:-translate-y-1/2 short:gap-2 short:text-[clamp(13px,3.7vh,15px)] short:leading-snug'

export const HEADING =
  'text-[clamp(32px,4.1vw,66px)] leading-none stack:pr-11 stack:text-[clamp(27px,7.2vw,52px)] short:text-[clamp(22px,6.4vh,36px)]'
