import type { ReactNode } from 'react'

export interface Skill {
  /** Written down the side of the card. */
  label: string
  name: string
  /** What I can do with it. */
  detail: string
  /** One short line on where I used it. */
  usedIn?: string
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
    detail: 'Running coding agents side by side with Claude Code and Codex, then reviewing what they write.',
    usedIn: 'Used in Agent Orchestrator.',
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
    detail: 'Typed code on both sides of an app: components, APIs and the data that moves between them.',
    usedIn: 'Used in Agent Orchestrator, MunchMap and AI-CallMate.',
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
    detail: 'Components, hooks, state with Redux, and full apps in Next.js. React Native for phones.',
    usedIn: 'Used in HireBus, SitCoin and AI-CallMate.',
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
    label: 'Databases',
    name: 'Databases',
    detail: 'MySQL and MongoDB most of all, and PostgreSQL too: schemas, queries and making them fast.',
    usedIn: 'MongoDB in SitCoin and HireBus, MySQL in Mavi ERP.',
    move: 'translateY(-7px)',
    art: (
      <>
        <path d="M18 46V78C18 86 32 92 50 92S82 86 82 78V46M18 62C18 70 32 76 50 76S82 70 82 62M18 46C18 54 32 60 50 60S82 54 82 46" />
        <g className="moves solid">
          <ellipse cx="50" cy="24" rx="32" ry="13" />
        </g>
      </>
    ),
  },
  {
    label: 'Core CS',
    name: 'Core computer science',
    detail: 'Data structures and algorithms, OOP, computer networks, DBMS and Git.',
    // Counted on LeetCode on 28 December 2026. Update by hand.
    usedIn: '280 problems solved on LeetCode.',
    move: 'translateY(-5px)',
    art: (
      <>
        <path d="M50 18L26 50M50 18L74 50M26 50L12 82M26 50L40 82M74 50L88 82" />
        <g className="solid">
          <circle cx="26" cy="50" r="9" />
          <circle cx="74" cy="50" r="9" />
          <circle cx="12" cy="82" r="8" />
          <circle cx="40" cy="82" r="8" />
          <circle cx="88" cy="82" r="8" />
        </g>
        <circle className="moves solid" cx="50" cy="18" r="11" />
      </>
    ),
  },
  {
    label: 'Docker',
    name: 'Docker',
    detail: 'Giving each service its own container, then running them together with Docker Compose.',
    usedIn: 'Used in MunchMap.',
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
    usedIn: 'Used in HireBus and MunchMap.',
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
  'Also Node.js, Python, GraphQL, Java, Spring Boot, C++, Redis, RabbitMQ, Winston, Cloudflare and Azure.'

export interface Hand {
  button: string
  name: string
  detail: string
  /** Positions in the skills list. */
  cards: number[]
}

/** Skills that work together. Each button deals its cards out of the hand. */
export const hands: Hand[] = [
  {
    button: 'Agentic coding',
    name: 'Agentic coding',
    detail: 'I build with Claude Code and Codex: plan the job, split it between agents, then review and test what comes back.',
    cards: [0, 1],
  },
  {
    button: 'Full stack',
    name: 'Full stack',
    detail: 'MERN, Next.js and Spring Boot, from the interface to the API, with Redis caching to keep it fast.',
    cards: [1, 2, 3],
  },
  {
    button: 'DevOps',
    name: 'DevOps',
    detail: 'Package an app with Docker, scale it with Kubernetes and host it on AWS, with files in S3 and Cloudflare in front.',
    cards: [5, 6, 7],
  },
  {
    button: 'Databases',
    name: 'Database management',
    detail: 'Strongest in MySQL and MongoDB, and I’ve worked with PostgreSQL. I design the schema first, then tune the queries.',
    cards: [3],
  },
  {
    button: 'Core CS',
    name: 'Core computer science',
    detail: 'DSA and OOP in C++ and Java, how networks and databases work, and Git. 78 of my LeetCode solves are hard ones.',
    cards: [4],
  },
]
