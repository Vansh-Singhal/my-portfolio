import { githubProfile } from './repos'

export interface Chapter {
  /** Where the step starts, as a fraction of the video. */
  at: number
  label: string
}

export interface Project {
  /** Also the page address (#sitcoin) and the video file name. */
  id: string
  name: string
  status: 'Live' | 'Prototype' | 'Demo' | 'In development'
  tagline: string
  summary: string
  stack: string
  features: string[]
  live?: string
  code?: string
  /** Which of the theme's three tile colours it uses. */
  tile: 0 | 1 | 2
  /** A phone recording rather than a browser one. */
  phone?: boolean
  video: { caption: string; alt: string; chapters: Chapter[] }
}

const github = (repo: string) => `${githubProfile}/${repo}`

/** The grid has a fixed place for each of the six, in this order: two wide, three small, one tall. */
export const projects: Project[] = [
  {
    id: 'sitcoin',
    name: 'SitCoin',
    status: 'Live',
    tagline: 'Send money, and ask for it back',
    summary: 'A live UPI-style payments app: send money to a contact, a bank account or a QR code, and ask for it back.',
    stack: 'React, Redux Toolkit, Node.js, MongoDB, JWT',
    features: [
      'Scan a QR code to pay',
      'Ask for a transfer to be reversed, with an approval step',
      'API responses in about 1.5 seconds across 100+ simulated transactions',
    ],
    live: 'https://sit-coin.onrender.com',
    code: github('Sit-Coin'),
    tile: 1,
    video: {
      caption: 'The real app, with made-up people and amounts',
      alt: 'Signing in to SitCoin, sending 2,000 rupees and asking for it back',
      chapters: [
        { at: 0, label: 'Sign in' },
        { at: 0.227, label: 'Check the balance' },
        { at: 0.331, label: 'Send ₹2,000' },
        { at: 0.629, label: 'Ask for it back' },
      ],
    },
  },
  {
    id: 'nextstop',
    name: 'NextStop',
    status: 'Live',
    tagline: 'Find a job, apply and track it',
    summary:
      'A live job site I built end to end: students search, apply and follow each application, and recruiters review every applicant on one page.',
    stack: 'React, Redux Toolkit, Three.js, Node.js, MongoDB, Cloudinary',
    features: [
      'Students see when a recruiter first opened their application, and what was decided',
      'Resumes stay private and open through links that last a few minutes',
      'The home page is a 3D bus stop with the newest jobs on its board',
    ],
    live: 'https://nextstop-production.up.railway.app',
    code: github('nextstop'),
    tile: 2,
    video: {
      caption: 'The real app, with made-up jobs and people',
      alt: 'Searching NextStop for a React job, applying to it and getting accepted',
      chapters: [
        { at: 0, label: 'Search' },
        { at: 0.387, label: 'Look inside' },
        { at: 0.48, label: 'Apply' },
        { at: 0.684, label: 'Review' },
        { at: 0.902, label: 'Get an answer' },
      ],
    },
  },
  {
    id: 'ai-callmate',
    name: 'AI-CallMate',
    status: 'Prototype',
    tagline: 'Video calls with AI chat',
    summary: 'Real-time video rooms over WebRTC, with live chat, verified accounts and AI replies built in.',
    stack: 'Next.js, TypeScript, LiveKit, MongoDB, OpenAI',
    features: [
      'Create a room or join one, with video through LiveKit',
      'Accounts verified by email',
      'AI replies through OpenAI',
    ],
    code: github('AI-CALLMATE'),
    tile: 2,
    video: {
      caption: 'Screens recreated from the app’s code',
      alt: 'Starting a video meeting and asking the AI chat for next steps',
      chapters: [
        { at: 0, label: 'Start a meeting' },
        { at: 0.268, label: 'Talk' },
        { at: 0.477, label: 'Ask AI' },
      ],
    },
  },
  {
    id: 'mavi-erp',
    name: 'Mavi ERP',
    status: 'Demo',
    tagline: 'One system, many companies',
    summary: 'Multi-tenant business software: many companies on one system, each with its own admins, employees and access rules.',
    stack: 'Java, Spring Boot, Spring Security, MySQL',
    features: [
      'Each company registers and signs in to its own space',
      'Admins add, edit and remove employees',
      'Access depends on role, enforced by Spring Security',
    ],
    tile: 0,
    video: {
      caption: 'Screens recreated from the app, with made-up people',
      alt: 'Registering a company in Mavi ERP, adding an employee and editing their role',
      chapters: [
        { at: 0, label: 'Register a company' },
        { at: 0.421, label: 'Add an employee' },
        { at: 0.77, label: 'Edit their role' },
      ],
    },
  },
  {
    id: 'blackjack',
    name: 'Blackjack',
    status: 'Live',
    tagline: 'The card game, in plain JavaScript',
    summary:
      'A full blackjack table with betting, splitting and insurance, engineered in plain JavaScript with OOP and MVC instead of a framework.',
    stack: 'JavaScript, HTML, CSS',
    features: [
      'A strategy chart that shows the best move for every hand',
      'Chips, hand history and the hand in play are still there after a refresh',
      'Tests cover the rules and check the chips over 20,000 games',
    ],
    live: 'https://blackjack-game-fsdproject.vercel.app/',
    code: github('blackjack-game'),
    tile: 1,
    video: {
      caption: 'The real game',
      alt: 'Betting on a hand of Blackjack, splitting it and winning, then a look at the stats, strategy chart and dark mode',
      chapters: [
        { at: 0, label: 'Bet' },
        { at: 0.189, label: 'Split' },
        { at: 0.44, label: 'Your play' },
        { at: 0.621, label: 'Strategy' },
        { at: 0.788, label: 'Dark mode' },
      ],
    },
  },
  {
    id: 'munchmap',
    name: 'MunchMap',
    status: 'In development',
    tagline: 'Campus food, ordered ahead',
    summary: 'A food-ordering backend architected as independent services, so each one can change without breaking the rest.',
    stack: 'TypeScript, Node.js, GraphQL, MongoDB, RabbitMQ, Docker',
    features: [
      'Students browse outlets and menus, and place orders',
      'Vendors manage opening hours, menus and incoming orders',
      'RabbitMQ announces every order change, so screens can update live',
      'Next: payments, Redis for caching and Winston for logs',
    ],
    code: github('MunchMap'),
    tile: 0,
    phone: true,
    video: {
      caption: 'A concept for the student app. The services behind it are the real project.',
      alt: 'Ordering a burger on a phone and following it until it is ready',
      chapters: [
        { at: 0, label: 'Pick an outlet' },
        { at: 0.162, label: 'Add to cart' },
        { at: 0.491, label: 'Place the order' },
        { at: 0.587, label: 'Follow it live' },
      ],
    },
  },
]

const media = `${import.meta.env.BASE_URL}media/`

export const mediaFor = (project: Project) => ({
  full: `${media}${project.id}.mp4`,
  small: `${media}${project.id}-small.mp4`,
  poster: `${media}${project.id}.jpg`,
})

export const projectFromHash = (hash: string) => projects.find((p) => `#${p.id}` === hash) ?? null

export const projectAfter = (project: Project) => projects[(projects.indexOf(project) + 1) % projects.length]
