export const profile = {
  name: 'Vansh Singhal',
  // pull requests checked on GitHub on 28 December 2026
  intro:
    'I’m a full stack developer in New Delhi who sees things through, from the first commit to launch. So far that’s meant building ERP-scale apps on my own and landing 50+ pull requests as part of a much larger team.',
  email: 'vansh.singhal@hotmail.com',
  links: [
    { label: 'LinkedIn', href: 'https://linkedin.com/in/vansh-singhal-182939289/' },
    { label: 'GitHub', href: 'https://github.com/Vansh-Singhal' },
    { label: 'LeetCode', href: 'https://leetcode.com/u/vansh_singhal_11/' },
  ],
  about:
    'I care how an app feels as much as how it’s built. Away from the keyboard it’s guitar, basketball and games.',
  timeline: [
    { what: 'SDE Intern,', link: { label: 'Orchestrator.inc', href: 'https://orchestrator.inc' }, detail: 'From Sep 2026' },
    { what: 'Full-stack intern, Credesoft', detail: 'From Nov 2025' },
    { what: 'B.Tech, Bennett University', detail: '2023 to 2027' },
  ],
}

/** The sections, in the order the page scrolls through them. */
export const SECTION = { intro: 0, github: 1, projects: 2, skills: 3, about: 4, contact: 5 } as const

export const navItems = [
  { label: 'GitHub', section: SECTION.github },
  { label: 'Projects', section: SECTION.projects },
  { label: 'Skills', section: SECTION.skills },
  { label: 'About', section: SECTION.about },
  { label: 'Contact', section: SECTION.contact },
]
