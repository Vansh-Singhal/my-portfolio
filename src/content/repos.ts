export interface Repo {
  /** One or two words, written on the step. The first steps are short, so keep those under 13 letters or so. */
  label: string
  /** Shown under the first step of each year. */
  year?: string
  name: string
  activity: string
  lesson: string
}

export const githubProfile = 'https://github.com/Vansh-Singhal'

/** The line under the heading. */
export const approach = 'From a card game to AI agents in two years.'

/** Oldest first. The page draws one step for each, and needs exactly eight. */
export const repos: Repo[] = [
  {
    label: 'Foundations',
    year: '2024',
    name: 'Blackjack',
    activity: 'MVC in 4 projects since November 2024',
    lesson:
      'Engineered a complete card game in plain JavaScript with OOP and MVC, and no framework to lean on.',
  },
  {
    label: 'Transactions',
    name: 'SitCoin',
    activity: 'Live, tested with 100+ simulated transactions',
    lesson:
      'Built a UPI-style payments app with QR transfers, JWT security and an approval flow for reversing money.',
  },
  {
    label: 'Access control',
    year: '2025',
    name: 'NextStop',
    activity: 'Live, tested with 50+ job posts and 30+ users',
    lesson:
      'Launched a hiring platform with JWT sign-in, role-based access and a full recruiter dashboard.',
  },
  {
    label: 'Immersive UI',
    name: 'Portfolio',
    activity: 'Next.js in 2025, this one in React in 2026',
    lesson:
      'Put a 3D Earth on the web with Three.js, then built this site, where each section morphs into the next.',
  },
  {
    label: 'WebSockets',
    name: 'AI-CallMate',
    activity: 'May 2025, Next.js and TypeScript',
    lesson:
      'Built live video rooms over WebSockets and WebRTC with LiveKit, plus AI replies through OpenAI.',
  },
  {
    label: 'Distributed systems',
    name: 'MunchMap',
    activity: '4 services and a gateway, each in Docker',
    lesson:
      'Architected a food-ordering backend as independent services behind a GraphQL gateway, linked by RabbitMQ events.',
  },
  {
    label: 'Sole developer',
    year: '2026',
    name: 'Credesoft',
    activity: 'Since November 2025, private on Bitbucket',
    lesson:
      'Delivered ERP-sized apps as the only developer: a warehouse system and a SaaS platform with speech-to-text.',
  },
  {
    label: 'Agentic AI',
    name: 'Agent Orchestrator',
    activity: '50+ merged pull requests in 4 months',
    lesson:
      'Built artifact comments and side chats for an AI agent platform with 16k stars, using Claude Code and Codex.',
  },
]
