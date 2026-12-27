import type { MotionValue } from 'motion/react'
import { createContext, use } from 'react'
import type { Scene } from './scene'

interface MorphState {
  scene: Scene
  /** Section + morph: 2 is the projects at rest, 2.5 is halfway to the skills. Changes every frame. */
  position: MotionValue<number>
  /** The step the small ball is on. */
  repo: number
  reduced: boolean
  registerText: (section: number, element: HTMLElement | null) => void
  scrollToSection: (section: number, instant?: boolean) => void
  scrollToRepo: (repo: number) => void
  isResting: (section: number) => boolean
  /** Freeze the page while a project page covers it. */
  hold: (held: boolean) => void
}

export const MorphContext = createContext<MorphState | null>(null)

export function useMorph() {
  const state = use(MorphContext)
  if (!state) throw new Error('useMorph needs a MorphProvider above it')
  return state
}
