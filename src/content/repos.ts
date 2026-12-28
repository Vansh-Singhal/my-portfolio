export interface Repo {
  /** One or two words, written on the step. */
  label: string
  /** Shown under the first step of each year. */
  year?: string
  name: string
  activity: string
  lesson: string
}

export const githubProfile = 'https://github.com/Vansh-Singhal'

// Counted on GitHub on 27 December 2026. Update these by hand.
export const contributions = '308 public contributions on GitHub since 2024, plus private work on Bitbucket.'

/** Oldest first. The page draws one step for each, and needs exactly eight. */
export const repos: Repo[] = [
  {
    label: 'MVC + OOP',
    year: '2024',
    name: 'Blackjack',
    activity: 'MVC in 4 projects since November 2024',
    lesson:
      'Object-oriented code in an MVC structure: the rules, the display and the input each live on their own.',
  },
  {
    label: 'Payments',
    name: 'SitCoin',
    activity: 'February 2025, MERN stack',
    lesson:
      'How a payment gateway works: QR transfers, balance checks, and reversals with an approval step.',
  },
  {
    label: 'Auth',
    year: '2025',
    name: 'HireBus',
    activity: 'Auth in 5 projects since February 2025',
    lesson:
      'Login, roles and speed: JWT sessions, separate access for candidates and recruiters, and saved state so pages open fast.',
  },
  {
    label: '3D motion',
    name: 'Portfolio',
    activity: 'April 2025, Next.js',
    lesson:
      '3D scenes with Three.js and page animation with Motion: what should move, and what should stay still.',
  },
  {
    label: 'WebRTC',
    name: 'AI-CallMate',
    activity: 'May 2025, Next.js',
    lesson:
      'Live video over WebRTC with LiveKit: joining rooms, chatting, and keeping everyone in sync.',
  },
  {
    label: 'Services',
    name: 'MunchMap',
    activity: '4 services and a gateway since September 2025',
    lesson:
      'Splitting one backend into services behind a GraphQL gateway, with RabbitMQ passing order events between them.',
  },
  {
    label: 'ERP',
    year: '2026',
    name: 'Credesoft',
    activity: 'Since November 2025, private work on Bitbucket',
    lesson:
      'ERP-sized apps as the only developer: a warehouse system and a SaaS platform, from the database to deployment.',
  },
  {
    label: 'Agentic',
    name: 'Agent Orchestrator',
    activity: 'September to December 2026, 49 merged pull requests',
    lesson:
      'Agentic coding on a 16k-star codebase: directing coding agents, then reviewing and shipping their work.',
  },
]
