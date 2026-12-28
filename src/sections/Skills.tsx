import { motion, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionStyle } from 'motion/react'
import { useState, type CSSProperties, type PointerEvent } from 'react'
import { BESIDE, HEADING, SectionFrame } from '../components/SectionFrame'
import { SplitHeading } from '../components/SplitHeading'
import { Swap } from '../components/Swap'
import { SECTION } from '../content/profile'
import { hands, otherSkills, skills, type Skill } from '../content/skills'
import { useMorph } from '../morph/MorphContext'
import { clamp } from '../morph/geometry'
import { landedOpacity } from '../morph/progress'
import type { Hand } from '../morph/scene'
import { faceStyle, useTheme } from '../theme/ThemeContext'

const NONE = -1

const descriptions = [
  ...skills.map((skill) => ({
    key: skill.label,
    title: skill.name,
    body: (
      <>
        <p>{skill.detail}</p>
        {skill.usedIn && <p className="text-[15px]">{skill.usedIn}</p>}
      </>
    ),
  })),
  ...hands.map((hand) => ({ key: hand.button, title: hand.name, body: <p>{hand.detail}</p> })),
]

export function Skills() {
  const { scene, position } = useMorph()
  const [picked, setPicked] = useState(0)
  const [played, setPlayed] = useState(NONE)
  // while morphing, the cards line up exactly with the canvas pieces under them
  const [resting, setResting] = useState(false)
  const opacity = useTransform(position, (p) => landedOpacity(p, SECTION.skills))

  useMotionValueEvent(position, 'change', (p) => {
    const here = Math.abs(p - SECTION.skills) <= 0.02
    setResting(here)
    if (!here) setPlayed(NONE)
  })

  const pick = (card: number) => {
    setPicked(card)
    setPlayed(NONE)
  }

  return (
    <SectionFrame
      section={SECTION.skills}
      label="Skills"
      textClass={`${BESIDE} w-[36vw]`}
      drawing={
        <motion.div style={{ opacity }}>
          {skills.map((skill, i) => (
            <Card
              key={skill.label}
              skill={skill}
              index={i}
              hand={scene.hand}
              picked={resting && played === NONE ? picked : NONE}
              played={resting ? played : NONE}
              isPicked={played === NONE && picked === i}
              onHover={() => played === NONE && setPicked(i)}
              onPick={() => pick(i)}
            />
          ))}
        </motion.div>
      }
    >
      <SplitHeading className={HEADING}>My hand of skills</SplitHeading>
      <Swap items={descriptions} active={played === NONE ? picked : skills.length + played} />
      <div className="flex max-w-[440px] flex-wrap gap-2 compact:max-w-none max-[420px]:grid max-[420px]:grid-cols-2 max-[420px]:[&>:last-child]:col-span-2" role="group" aria-label="Play a hand">
        {hands.map((hand, i) => (
          <button
            key={hand.button}
            type="button"
            className="chip compact:px-3 compact:text-sm short:px-2! short:text-[13px]!"
            aria-pressed={played === i}
            onClick={() => setPlayed(played === i ? NONE : i)}
          >
            {hand.button}
          </button>
        ))}
      </div>
      <p className="text-[15px] max-[560px]:hidden short:hidden">{otherSkills}</p>
    </SectionFrame>
  )
}

interface CardProps {
  skill: Skill
  index: number
  hand: Hand
  picked: number
  played: number
  isPicked: boolean
  onHover: () => void
  onPick: () => void
}

const TILT = { stiffness: 320, damping: 26 }

function Card({ skill, index, hand, picked, played, isPicked, onHover, onPick }: CardProps) {
  const { reduced } = useMorph()
  const { theme } = useTheme()
  const { cardWidth, cardHeight, corner, strip } = hand
  const { x, y, angle } = hand.place(index, picked, played)
  const inPlay = played !== NONE && hands[played].cards.includes(index)

  // where the pointer is on the card, 0 to 1
  const pointerX = useMotionValue(0.5)
  const pointerY = useMotionValue(0.5)
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-13, 13]), TILT)
  const rotateX = useSpring(useTransform(pointerY, [0, 1], [10, -10]), TILT)
  const lightX = useTransform(pointerX, (v) => `${v * 100}%`)
  const lightY = useTransform(pointerY, (v) => `${v * 100}%`)
  const [tilting, setTilting] = useState(false)

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    pointerX.set(clamp((e.clientX - box.left) / box.width))
    pointerY.set(clamp((e.clientY - box.top) / box.height))
    setTilting(true)
  }
  const onPointerLeave = () => {
    pointerX.set(0.5)
    pointerY.set(0.5)
    setTilting(false)
  }

  const face = {
    ...faceStyle(theme, theme.cards[index % 3]),
    transformPerspective: 700,
    rotateX,
    rotateY,
    '--light-x': lightX,
    '--light-y': lightY,
    '--foil': tilting ? 0.5 : inPlay ? 0.34 : 0,
    '--move': skill.move,
  } as MotionStyle

  return (
    <motion.button
      type="button"
      aria-label={skill.name}
      aria-pressed={isPicked}
      data-picked={isPicked}
      data-in-play={inPlay}
      className="absolute top-0 left-0 focus-visible:-outline-offset-6"
      style={{ width: cardWidth, height: cardHeight, borderRadius: corner, zIndex: inPlay ? 2 : 0 }}
      initial={false}
      animate={{ x: x - cardWidth / 2, y: y - cardHeight / 2, rotate: (angle * 180) / Math.PI }}
      transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 22 }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover()}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onFocus={(e) => e.target.matches(':focus-visible') && onHover()}
      onClick={onPick}
    >
      <motion.span className="card-face face block" style={face}>
        <b
          className="absolute top-0 bottom-0 left-0 z-1 flex items-center pt-[9%] text-[clamp(13px,1.35vw,20px)] leading-none font-extrabold whitespace-nowrap [font-stretch:108%] [writing-mode:vertical-rl]"
          style={{ width: strip }}
        >
          {skill.label}
        </b>
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="card-art absolute top-1/2 right-[7%] z-1 aspect-square -translate-y-1/2"
          style={{ width: `calc(93% - ${strip}px)` } as CSSProperties}
        >
          {skill.art}
        </svg>
      </motion.span>
    </motion.button>
  )
}
