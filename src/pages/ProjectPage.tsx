import { motion, useAnimationFrame } from 'motion/react'
import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'
import { ArrowLeft, ArrowRight } from '../components/icons'
import { mediaFor, projectAfter, type Chapter, type Project } from '../content/projects'
import { CLOSED } from '../hooks/useProjectRoute'
import { useWholeVideo } from '../hooks/useWholeVideo'
import { useMorph } from '../morph/MorphContext'
import { clamp } from '../morph/geometry'
import { faceStyle, groundStyle, useTheme } from '../theme/ThemeContext'

interface Props {
  project: Project
  paused: boolean
  onPause: (paused: boolean) => void
}

const open = (hash: string) => {
  location.hash = hash
}

export function ProjectPage({ project, paused, onPause }: Props) {
  const { theme } = useTheme()
  const { reduced } = useMorph()
  const video = useRef<HTMLVideoElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const { full, poster } = mediaFor(project)
  const src = useWholeVideo(full)
  const next = projectAfter(project)
  const tone = theme.tiles[project.tile]

  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  useEffect(() => {
    if (reduced || !src) return
    if (paused) video.current?.pause()
    else video.current?.play().catch(() => {})
  }, [paused, reduced, src])

  const jumpTo = (at: number) => {
    const element = video.current
    if (!element?.duration) return
    element.currentTime = at * element.duration + 0.02
    if (!paused) element.play().catch(() => {})
  }

  const player = (
    <video
      ref={video}
      src={src}
      poster={poster}
      aria-label={project.video.alt}
      muted
      loop
      playsInline
      controls={reduced}
      preload={reduced ? 'none' : 'auto'}
      className={
        project.phone
          ? 'aspect-[390/844] h-[min(calc(100vh-380px),720px)] min-h-[400px] w-auto max-w-none'
          : 'aspect-[16/10] w-full'
      }
    />
  )

  const style = {
    ...groundStyle(theme, 'paper', 'accent'),
    '--glow': theme.swatches[tone].color,
    '--second-glow': theme.swatches[tone === 'accent' ? 'soft' : 'accent'].color,
  } as CSSProperties

  return (
    <div
      id="project-page"
      data-lenis-prevent
      className="project-page fixed inset-0 z-10 overflow-auto overscroll-contain text-on-ground"
      style={style}
    >
      <button
        type="button"
        className="btn fixed! top-[18px] left-[max(3vw,16px)] z-2"
        onClick={() => open(CLOSED)}
      >
        <ArrowLeft />
        Back
      </button>

      <main className="px-[max(5vw,20px)] pt-20">
        <motion.h1
          ref={heading}
          tabIndex={-1}
          className="origin-top-left text-[clamp(42px,6.6vw,104px)] leading-[.88] outline-none"
          initial={reduced ? false : { y: 60, rotate: 2 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ duration: 0.9, ease: [0.2, 0.9, 0.2, 1] }}
        >
          {project.name}
        </motion.h1>

        <div className="mt-[26px] grid gap-x-[4vw] gap-y-7 min-[1000px]:grid-cols-[minmax(0,1fr)_auto]">
          <div className="grid justify-items-center gap-3.5 min-[1000px]:w-[min(60vw,calc((100vh-340px)*1.6))]">
            {project.phone ? (
              <div className="face grid w-full justify-items-center rounded-3xl px-4 py-7" style={faceStyle(theme, tone)}>
                <div className="frame frame-phone">{player}</div>
              </div>
            ) : (
              <div className="frame w-full rounded-2xl">{player}</div>
            )}
            <Chapters chapters={project.video.chapters} video={video} onJump={jumpTo} />
            <div className="mb-3.5 flex w-full flex-wrap items-center justify-between gap-x-4.5 gap-y-2 text-[15px]">
              <span>{project.video.caption}</span>
              {!reduced && (
                <button type="button" className="btn btn-small" onClick={() => onPause(!paused)}>
                  {paused ? 'Play' : 'Pause'}
                </button>
              )}
            </div>
          </div>

          <div className="grid content-start gap-5 min-[1000px]:-order-1">
            <p className="text-[clamp(20px,1.75vw,25px)] leading-[1.35] font-[550]">{project.summary}</p>
            <p className="text-base">
              <b>{project.status}.</b> Built with {project.stack}.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
              {project.live && (
                <a className="btn" href={project.live}>
                  Open the live site <ArrowRight />
                </a>
              )}
              {project.code && (
                <a className="fill-link" href={project.code}>
                  Code on GitHub
                </a>
              )}
            </div>
          </div>
        </div>

        <ul
          aria-label="What it does"
          className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-x-10 gap-y-4.5 py-[clamp(32px,4vw,60px)] text-lg leading-[1.4]"
        >
          {project.features.map((feature) => (
            <li key={feature} className="border-t-3 border-fill pt-3.5">
              {feature}
            </li>
          ))}
        </ul>
      </main>

      <button
        type="button"
        className="face group block w-full px-[max(5vw,20px)] py-[clamp(36px,6vw,80px)] text-left font-[650] focus-visible:-outline-offset-6"
        style={faceStyle(theme, theme.tiles[next.tile])}
        onClick={() => open(next.id)}
      >
        Next project
        <b className="block text-[clamp(44px,9vw,140px)] leading-none font-[850] tracking-[-.03em] wrap-anywhere transition-transform duration-600 ease-glide [font-stretch:122%] group-hover:translate-x-[3vw]">
          {next.name}
        </b>
      </button>
    </div>
  )
}

interface ChaptersProps {
  chapters: Chapter[]
  video: RefObject<HTMLVideoElement | null>
  onJump: (at: number) => void
}

/** The steps of the video. Each bar fills while its step plays; press one to jump there. */
function Chapters({ chapters, video, onJump }: ChaptersProps) {
  const bars = useRef<(HTMLButtonElement | null)[]>([])
  const endOf = (i: number) => chapters[i + 1]?.at ?? 1

  useAnimationFrame(() => {
    const element = video.current
    if (!element) return
    const played = element.duration ? element.currentTime / element.duration : 0
    chapters.forEach(({ at }, i) => {
      bars.current[i]?.style.setProperty('--played', String(clamp((played - at) / (endOf(i) - at))))
    })
  })

  return (
    <div className="flex w-full gap-1.5 max-[560px]:flex-wrap">
      {chapters.map(({ at, label }, i) => (
        <button
          key={label}
          type="button"
          ref={(element) => {
            bars.current[i] = element
          }}
          className="chapter"
          style={{ '--length': Math.max(0.16, endOf(i) - at) } as CSSProperties}
          onClick={() => onJump(at)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
