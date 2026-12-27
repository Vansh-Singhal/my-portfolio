import type { ReactNode } from 'react'

export interface Skill {
  /** Written down the side of the card. */
  label: string
  name: string
  detail: string
  /** Line drawing in a 100 by 100 box. "solid" fills a shape; "moves" is the part that moves when picked. */
  art: ReactNode
  /** How the moving part moves. */
  move: string
}

const spokes = Array.from({ length: 7 }, (_, i) => {
  const a = (i * 2 * Math.PI) / 7 - Math.PI / 2
  const at = (r: number) => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`
  return `M${at(10)}L${at(46)}`
}).join('')

/** The page deals exactly eight cards. */
export const skills: Skill[] = [
  {
    label: 'Agents',
    name: 'Agent orchestration',
    detail:
      'Running several coding agents side by side and keeping people in control. It’s my daily work on Agent Orchestrator.',
    move: 'rotate(72deg)',
    art: (
      <>
        <g className="moves">
          <path d="M50 50L50 14M50 50L84 38M50 50L72 81M50 50L28 81M50 50L16 38" />
          <g className="solid">
            <circle cx="50" cy="13" r="9" />
            <circle cx="85" cy="38" r="9" />
            <circle cx="72" cy="82" r="9" />
            <circle cx="28" cy="82" r="9" />
            <circle cx="15" cy="38" r="9" />
          </g>
        </g>
        <circle className="solid" cx="50" cy="50" r="16" />
      </>
    ),
  },
  {
    label: 'TypeScript',
    name: 'TypeScript',
    detail: 'My main language: Agent Orchestrator, MunchMap and AI-CallMate.',
    move: 'rotate(180deg)',
    art: (
      <>
        <path d="M30 16c-14 0-8 22-9 28-1 5-6 6-9 6 3 0 8 1 9 6 1 6-5 28 9 28M70 16c14 0 8 22 9 28 1 5 6 6 9 6-3 0-8 1-9 6-1 6 5 28-9 28" />
        <g className="moves solid">
          <circle cx="50" cy="38" r="6.500" />
          <circle cx="50" cy="62" r="6.500" />
        </g>
      </>
    ),
  },
  {
    label: 'React',
    name: 'React and Next.js',
    detail: 'Interfaces for HireBus, SitCoin and AI-CallMate, plus React Native on a phone.',
    move: 'rotate(120deg)',
    art: (
      <>
        <g className="moves">
          {[0, 60, 120].map((a) => (
            <ellipse key={a} cx="50" cy="50" rx="44" ry="17" transform={`rotate(${a} 50 50)`} />
          ))}
        </g>
        <circle className="solid" cx="50" cy="50" r="8" />
      </>
    ),
  },
  {
    label: 'Python',
    name: 'Python',
    detail: 'APIs with FastAPI and Flask.',
    move: 'translateY(5px)',
    art: (
      <>
        <path strokeWidth="13" d="M18 84c22 6 30-6 22-17S14 48 26 33s34 6 45-4" />
        <path strokeWidth="13" d="M71 29c6-6 16-2 14 6" />
        <path className="moves" strokeWidth="4" d="M86 45l1 11M87 56l-5 6M87 56l5 6" />
      </>
    ),
  },
  {
    label: 'GraphQL',
    name: 'GraphQL',
    detail: 'The gateway in front of MunchMap’s user, vendor and menu services.',
    move: 'rotate(60deg)',
    art: (
      <g className="moves">
        <path d="M50 12L83 31V69L50 88L17 69V31zM50 12L83 69H17z" />
        <g className="solid">
          <circle cx="50" cy="12" r="8" />
          <circle cx="83" cy="31" r="8" />
          <circle cx="83" cy="69" r="8" />
          <circle cx="50" cy="88" r="8" />
          <circle cx="17" cy="69" r="8" />
          <circle cx="17" cy="31" r="8" />
        </g>
      </g>
    ),
  },
  {
    label: 'Docker',
    name: 'Docker',
    detail: 'MunchMap runs one container for each service.',
    move: 'translateY(-6px)',
    art: (
      <>
        <path d="M6 60H94C92 80 76 90 52 90 24 90 8 80 6 60z" />
        <g className="moves solid">
          <rect x="18" y="38" width="16" height="15" rx="2" />
          <rect x="38" y="38" width="16" height="15" rx="2" />
          <rect x="58" y="38" width="16" height="15" rx="2" />
          <rect x="38" y="19" width="16" height="15" rx="2" />
          <rect x="58" y="19" width="16" height="15" rx="2" />
        </g>
      </>
    ),
  },
  {
    label: 'Kubernetes',
    name: 'Kubernetes',
    detail: 'The basics: deploying containers, scaling them and keeping them running.',
    move: 'rotate(102.8deg)',
    art: (
      <>
        <g className="moves">
          <circle cx="50" cy="50" r="31" />
          <path d={spokes} />
        </g>
        <circle className="solid" cx="50" cy="50" r="9" />
      </>
    ),
  },
  {
    label: 'AWS',
    name: 'AWS',
    detail: 'EC2 for servers, S3 for files and IAM for access.',
    move: 'translateX(5px)',
    art: (
      <path
        className="moves"
        d="M27 76C8 76 6 50 25 48 24 24 58 18 65 40 84 36 94 50 90 62 88 71 81 76 73 76z"
      />
    ),
  },
]

export const otherSkills =
  'Also Node.js, Java, Spring Boot, C++, MongoDB, MySQL, Redis, RabbitMQ, Winston, Cloudflare and Azure.'

export interface Hand {
  button: string
  name: string
  detail: string
  /** Positions in the skills list. */
  cards: number[]
}

/** Cards that were played together on one project. */
export const hands: Hand[] = [
  {
    button: 'Run agents',
    name: 'Agent Orchestrator',
    detail: 'Agents do the coding, TypeScript holds it together and React shows what each one is doing.',
    cards: [0, 1, 2],
  },
  {
    button: 'Order lunch',
    name: 'MunchMap',
    detail: 'TypeScript services behind one GraphQL gateway, each in its own Docker container.',
    cards: [1, 4, 5],
  },
  {
    button: 'Start a call',
    name: 'AI-CallMate',
    detail: 'Next.js and TypeScript around LiveKit video rooms.',
    cards: [1, 2],
  },
  {
    button: 'Go live',
    name: 'Taking an app live',
    detail: 'Package it with Docker, run it on Kubernetes and host it on AWS, with Cloudflare in front.',
    cards: [5, 6, 7],
  },
]
