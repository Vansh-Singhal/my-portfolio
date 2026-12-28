import { motion, useMotionValueEvent, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { SectionFrame } from '../components/SectionFrame'
import { SplitHeading } from '../components/SplitHeading'
import { SECTION } from '../content/profile'
import { mediaFor, projects, type Project } from '../content/projects'
import { useWholeVideo } from '../hooks/useWholeVideo'
import { TOUCH } from '../morph/device'
import { useMorph } from '../morph/MorphContext'
import { landedOpacity } from '../morph/progress'
import type { Box } from '../morph/scene'
import { faceStyle, useTheme } from '../theme/ThemeContext'

interface Props {
  /** A project page is on top. */
  covered: boolean
  paused: boolean
  onPause: (paused: boolean) => void
}

/** Six videos and a morph at once is a lot for a phone, so there they wait for the tiles to land. */
const isNear = (position: number) =>
  position > SECTION.projects - (TOUCH ? 0.05 : 0.3) && position < SECTION.projects + (TOUCH ? 0.05 : 0.4)

export function Projects({ covered, paused, onPause }: Props) {
  const { scene, position, reduced } = useMorph()
  const opacity = useTransform(position, (p) => landedOpacity(p, SECTION.projects))
  const [near, setNear] = useState(() => isNear(position.get()))
  useMotionValueEvent(position, 'change', (p) => setNear(isNear(p)))
  const playing = near && !covered && !paused && !reduced

  return (
    <SectionFrame
      section={SECTION.projects}
      label="Projects"
      textClass="top-[86px] right-[max(6vw,20px)] flex items-center gap-x-7 gap-y-2 stack:top-5 stack:right-16 stack:gap-x-3.5 short:top-[68px]"
      drawing={
        <motion.div style={{ opacity }}>
          {projects.map((project, i) => (
            <Tile key={project.id} project={project} box={scene.tiles[i]} order={i} playing={playing} />
          ))}
        </motion.div>
      }
    >
      <SplitHeading className="text-[clamp(30px,3.4vw,54px)] leading-none short:text-[26px]">Projects</SplitHeading>
      <p className="flex-1 text-base compact:invisible stack:hidden">Six builds, each shown the way someone would use it.</p>
      {!reduced && (
        <button type="button" className="btn btn-small" onClick={() => onPause(!paused)}>
          {paused ? 'Play' : 'Pause'}
        </button>
      )}
    </SectionFrame>
  )
}

function Tile({ project, box, order, playing }: { project: Project; box: Box; order: number; playing: boolean }) {
  const { theme } = useTheme()
  const video = useRef<HTMLVideoElement>(null)
  const [settled, setSettled] = useState(false)
  const { small, poster } = mediaFor(project)
  const src = useWholeVideo(small, settled)

  // fetch the videos one by one, once the page has settled
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), 900 + order * 450)
    return () => clearTimeout(timer)
  }, [order])

  useEffect(() => {
    const element = video.current
    if (!element || !src) return
    if (playing) element.play().catch(() => {}) // refused in some battery savers; the poster stays
    else element.pause()
  }, [playing, src])

  return (
    <a
      id={`tile-${project.id}`}
      href={`#${project.id}`}
      aria-label={`Open ${project.name}. ${project.video.alt}`}
      className="tile face"
      style={{ ...faceStyle(theme, theme.tiles[project.tile]), left: box.x, top: box.y, width: box.w, height: box.h }}
    >
      <span className="absolute top-[15px] right-4 left-5 grid leading-tight compact:top-2 compact:right-2 compact:left-3">
        <b className="text-[21px] font-extrabold tracking-[-.01em] [font-stretch:110%] compact:text-base">
          {project.name}
        </b>
        <span className="truncate text-[14.5px] font-[550] compact:hidden">{project.tagline}</span>
      </span>
      <span className={project.phone ? 'frame frame-phone' : 'frame'}>
        <video
          ref={video}
          className="w-full"
          src={src}
          poster={poster}
          width={project.phone ? 390 : 720}
          height={project.phone ? 844 : 450}
          preload="auto"
          muted
          loop
          playsInline
          tabIndex={-1}
        />
      </span>
      <span className="btn btn-small">Open</span>
    </a>
  )
}
