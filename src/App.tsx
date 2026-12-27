import { useState } from 'react'
import { Nav } from './components/Nav'
import { ThemeSwitcher } from './components/ThemeSwitcher'
import { useProjectRoute } from './hooks/useProjectRoute'
import { MorphProvider } from './morph/MorphProvider'
import { ProjectPage } from './pages/ProjectPage'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { GitHub } from './sections/GitHub'
import { Intro } from './sections/Intro'
import { Projects } from './sections/Projects'
import { Skills } from './sections/Skills'
import { ThemeProvider } from './theme/ThemeProvider'

export default function App() {
  return (
    <ThemeProvider>
      <MorphProvider>
        <Site />
      </MorphProvider>
    </ThemeProvider>
  )
}

function Site() {
  const { open, wipe } = useProjectRoute()
  const [paused, setPaused] = useState(false)
  const covered = open !== null

  return (
    <>
      <main inert={covered}>
        <Intro />
        <GitHub />
        <Projects covered={covered} paused={paused} onPause={setPaused} />
        <Skills />
        <About />
        <Contact />
      </main>
      <ThemeSwitcher inert={covered} />
      <Nav inert={covered} />
      {open && <ProjectPage key={open.id} project={open} paused={paused} onPause={setPaused} />}
      <div ref={wipe} aria-hidden="true" className="wipe pointer-events-none fixed inset-0 z-20 flex">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </>
  )
}
