import type { ReactNode } from 'react'
import type { ThemeKey } from '../theme/themes'

const Arrow = ({ className, d }: { className: string; d: string }) => (
  <svg
    className={className}
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
)

export const ArrowRight = () => <Arrow className="arrow" d="M3 9h12M10 4l5 5-5 5" />
export const ArrowLeft = () => <Arrow className="arrow-back" d="M15 9H3M8 4L3 9l5 5" />
export const ArrowOut = () => <Arrow className="arrow-out" d="M4 14L14 4M6 4h8v8" />

const themeDrawings: Record<ThemeKey, ReactNode> = {
  // a flame, a basketball, a spade and a plectrum
  ember: <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2.500 1.300-4 2.500-5 .2 2 1 3 2 3.500C10.500 9 10.500 6 12 3z" />,
  court: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18M3 12h18M5.600 5.600c4 4 4 8.800 0 12.800M18.400 5.600c-4 4-4 8.800 0 12.800" />
    </>
  ),
  table: (
    <path d="M12 3c-1.500 3.500-7.500 6-7.500 10.500 0 3.600 4.800 4.600 6.700 1.700L9.500 21h5l-1.700-5.800c1.900 2.900 6.700 1.900 6.700-1.700C19.500 9 13.500 6.500 12 3z" />
  ),
  stage: <path d="M12 21C8.500 18 4 11 4 7c0-2.600 3.600-4 8-4s8 1.400 8 4c0 4-4.500 11-8 14z" />,
}

export const ThemeIcon = ({ theme }: { theme: ThemeKey }) => (
  <svg
    className="h-6 w-6 transition-transform duration-600 ease-spring group-hover:scale-115 group-hover:-rotate-24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    {themeDrawings[theme]}
  </svg>
)
