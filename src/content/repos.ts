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
export const contributions = '308 public contributions on GitHub since 2024.'

/** Oldest first. The page draws one step for each, and needs exactly eight. */
export const repos: Repo[] = [
  {
    label: 'Structure',
    year: '2024',
    name: 'Blackjack',
    activity: 'November 2024, 2 commits',
    lesson: 'Keep the rules, the display and the input apart, and a small game stays easy to change.',
  },
  {
    label: 'Payments',
    name: 'SitCoin',
    activity: 'February 2025, 60 commits',
    lesson: 'Money needs a way back. I built transfer reversals with an approval step.',
  },
  {
    label: 'Two roles',
    year: '2025',
    name: 'HireBus',
    activity: 'February 2025, 15 commits',
    lesson: 'Candidates and recruiters share one app but see different things, so access rules come first.',
  },
  {
    label: 'Motion',
    name: 'Portfolio',
    activity: 'April 2025, 24 commits',
    lesson: 'My first site built around animation, with Next.js, Motion and Three.js.',
  },
  {
    label: 'Live video',
    name: 'AI-CallMate',
    activity: 'May 2025, 13 commits',
    lesson: 'Video rooms and chat with LiveKit, and what real-time state does to a simple page.',
  },
  {
    label: 'Mobile',
    name: 'React Native CRUD',
    activity: 'August 2025, 12 commits',
    lesson: 'The React I knew, on a phone, with Expo and Redux.',
  },
  {
    label: 'Services',
    name: 'MunchMap',
    activity: 'September 2025, 32 commits',
    lesson:
      'Splitting one backend into services behind a GraphQL gateway, with RabbitMQ passing order events between them.',
  },
  {
    label: 'Agents',
    year: '2026',
    name: 'Agent Orchestrator',
    activity: 'September to December 2026, 49 merged pull requests',
    lesson: 'Shipping into a 16k-star codebase: side chats, find in chat, and comments on files that agents make.',
  },
]
