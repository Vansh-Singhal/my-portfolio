import { animate, stagger } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { SECTION } from '../content/profile'
import { projectFromHash, type Project } from '../content/projects'
import { useMorph } from '../morph/MorphContext'
import { useTheme } from '../theme/ThemeContext'

/** The address that closes a project page. */
export const CLOSED = '#work'

const SHARED_NAME = 'project'
const tileOf = (project: Project) => document.getElementById(`tile-${project.id}`)
const pageElement = () => document.getElementById('project-page')

/**
 * The address decides which project page is open, so links and the back button just work.
 * A tile grows into its page. Everything else, such as next project, goes through a wipe.
 */
export function useProjectRoute() {
  const { scrollToSection, isResting, hold, reduced } = useMorph()
  const { theme } = useTheme()
  const [open, setOpen] = useState(() => projectFromHash(location.hash))
  const wipe = useRef<HTMLDivElement>(null)
  const current = useRef(open)
  const busy = useRef(false)

  const show = (project: Project | null) => {
    const previous = current.current
    current.current = project
    flushSync(() => setOpen(project))
    hold(project !== null)
    if (!project && previous) tileOf(previous)?.focus({ preventScroll: true })
  }

  const grow = async (target: Project | null, from: Project | null) => {
    const project = target ?? from
    const tile = project && tileOf(project)
    const start = target ? tile : pageElement()
    if (!tile || !start) return show(target)
    start.style.viewTransitionName = SHARED_NAME
    const transition = document.startViewTransition(() => {
      start.style.viewTransitionName = ''
      show(target)
      const end = target ? pageElement() : tile
      if (end) end.style.viewTransitionName = SHARED_NAME
    })
    await transition.finished.catch(() => {})
    tile.style.viewTransitionName = ''
    pageElement()?.style.removeProperty('view-transition-name')
  }

  const wipeTo = async (target: Project | null, from: Project | null) => {
    const project = target ?? from
    const curtain = wipe.current
    if (reduced || !project || !curtain) return show(target)
    const strips = [...curtain.children]
    curtain.style.color = theme.swatches[theme.tiles[project.tile]].color
    const timing = { duration: 0.48, delay: stagger(0.038), ease: [0.7, 0, 0.2, 1] as const }
    curtain.style.setProperty('--origin', '100%')
    await animate(strips, { scaleY: [0, 1] }, timing)
    show(target)
    curtain.style.setProperty('--origin', '0%')
    await animate(strips, { scaleY: [1, 0] }, { ...timing, delay: stagger(0.038, { startDelay: 0.06 }) })
  }

  const follow = async () => {
    if (busy.current) return
    busy.current = true
    // the address may change again while a transition is running
    for (;;) {
      const target = projectFromHash(location.hash)
      const from = current.current
      if (target === from) break
      const resting = isResting(SECTION.projects)
      if (target && !from && !resting) scrollToSection(SECTION.projects, true)
      const canGrow = !reduced && resting && !(target && from) && 'startViewTransition' in document
      await (canGrow ? grow(target, from) : wipeTo(target, from))
    }
    busy.current = false
  }

  const latest = useRef(follow)
  useEffect(() => {
    latest.current = follow
  })

  useEffect(() => {
    const onHashChange = () => void latest.current()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && current.current) location.hash = CLOSED
    }
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  // opened straight from a link: put the page behind it at the projects
  const started = useRef(false)
  useEffect(() => {
    if (started.current || !current.current) return
    started.current = true
    scrollToSection(SECTION.projects, true)
    hold(true)
  }, [scrollToSection, hold])

  return { open, wipe }
}
