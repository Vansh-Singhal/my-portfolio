// Turns the scroll position into "which section, and how far into the morph to the next one".

import { SECTION } from '../content/profile'
import { TOUCH } from './device'
import { clamp } from './geometry'
import { PIECES, SECTIONS } from './scene'

/** Length of each section in screens. The last part of each is its morph into the next. */
export const LENGTHS = TOUCH ? [0.8, 2.55, 1.05, 1.15, 1, 1] : [1.05, 3.5, 1.35, 1.5, 1.3, 1]
/** How much scrolling one morph takes, in screens. */
export const MORPH = TOUCH ? 0.55 : 0.8

export const sectionTop = (section: number, height: number) =>
  LENGTHS.slice(0, section).reduce((sum, length) => sum + length, 0) * height

export const pageLength = LENGTHS.reduce((sum, length) => sum + length, 0)

const githubHold = (LENGTHS[SECTION.github] - MORPH) / PIECES

/** Where to scroll so that the ball lands on one step of the staircase. */
export const repoTop = (repo: number, height: number) =>
  sectionTop(SECTION.github, height) + (repo + 0.5) * githubHold * height

export interface Progress {
  section: number
  /** 0 while the section is at rest, 1 when the next one has arrived. */
  morph: number
  repo: number
}

export function readProgress(scroll: number, height: number, reduced: boolean): Progress {
  let section = 0
  while (section < SECTIONS - 1 && scroll >= sectionTop(section + 1, height) - 0.5) section++
  let morph = 0
  if (section < SECTIONS - 1) {
    const span = MORPH * height
    morph = clamp((scroll - (sectionTop(section + 1, height) - span)) / span)
    if (morph > 0.997) morph = 1
    if (reduced) morph = morph < 0.5 ? 0 : 1
  }
  const repo = Math.floor((scroll - sectionTop(SECTION.github, height)) / (githubHold * height))
  return { section, morph, repo: clamp(repo, 0, PIECES - 1) }
}

// "position" below is section + morph: 2 is the projects at rest, 2.5 is halfway to the skills.

/** How far a section's words have come in, 0 to 1. */
export const enterAmount = (position: number, section: number) =>
  position >= section ? 1 : clamp((position - section + 1 - 0.36) / 0.4)

/** How far a section's words have left, 0 to 1. */
export const leaveAmount = (position: number, section: number) => clamp((position - section) / 0.42)

export const textOpacity = (position: number, section: number) =>
  (section === 0 ? 1 : clamp(enterAmount(position, section) * 1.6)) * (1 - leaveAmount(position, section))

/** Real tiles, steps and cards only show once the canvas pieces have landed underneath them. */
export const landedOpacity = (position: number, section: number) =>
  position >= section ? 1 - clamp((position - section) / 0.1) : clamp((position - section + 1 - 0.88) / 0.12)
