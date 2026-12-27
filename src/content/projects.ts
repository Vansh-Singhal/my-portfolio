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
    summary: 'A UPI-style payments app for sending money to contacts, bank accounts or a QR code.',
    stack: 'React, Redux Toolkit, Node.js, MongoDB, JWT',
    features: [
      'Scan a QR code to pay',
      'Ask for a transfer to be reversed, with an approval step',
      'A dashboard for balances, spending and recent transactions',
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
    id: 'hirebus',
    name: 'HireBus',
    status: 'Live',
    tagline: 'Find a job, apply and track it',
    summary: 'A job platform where candidates search and apply, and recruiters post listings and manage applicants.',
    stack: 'React, Redux Toolkit, Node.js, MongoDB, Cloudinary',
    features: [
      'Job search, listings and one place to track applications',
      'A recruiter dashboard for posting jobs and managing applicants',
      'Sign-in with JWT and cookies, and file uploads through Cloudinary',
    ],
    live: 'https://hirebus-4mvb.onrender.com/',
    code: github('HIREBUS'),
    tile: 2,
    video: {
      caption: 'The real app, with made-up jobs',
      alt: 'Searching HireBus for React jobs, applying to one and checking its status',
      chapters: [
        { at: 0, label: 'Search' },
        { at: 0.205, label: 'Compare jobs' },
        { at: 0.439, label: 'Apply' },
        { at: 0.649, label: 'Track it' },
      ],
    },
  },
  {
    id: 'ai-callmate',
    name: 'AI-CallMate',
    status: 'Prototype',
    tagline: 'Video calls with AI chat',
    summary: 'Video call rooms with live chat, email-verified accounts and an OpenAI endpoint for AI replies.',
    stack: 'Next.js, TypeScript, LiveKit, MongoDB, OpenAI',
    features: [
      'Create a room or join one, with video through LiveKit',
      'Accounts verified by email',
      'An early build, not deployed yet',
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
    summary: 'Business software that several companies can share, each with its own admins and employees.',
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
    summary: 'The card game in the browser, built to learn the model-view-controller pattern properly.',
    stack: 'JavaScript, HTML, Tailwind CSS',
    features: [
      'Hit, stand and start a new game',
      'A scoreboard and history of past games',
      'Game rules, display and input kept in separate layers',
    ],
    live: 'https://blackjack-game-fsdproject.vercel.app/',
    code: github('blackjack-game'),
    tile: 1,
    video: {
      caption: 'The real game',
      alt: 'Two rounds of Blackjack: a loss, then a win',
      chapters: [
        { at: 0, label: 'Deal' },
        { at: 0.103, label: 'Hit' },
        { at: 0.208, label: 'Stand' },
        { at: 0.517, label: 'Play again' },
      ],
    },
  },
  {
    id: 'munchmap',
    name: 'MunchMap',
    status: 'In development',
    tagline: 'Campus food, ordered ahead',
    summary: 'A food-ordering backend for students and food vendors, split into services that each own one job.',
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
