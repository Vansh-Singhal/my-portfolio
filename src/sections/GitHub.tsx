import { motion, useTransform } from 'motion/react'
import { BESIDE, HEADING, SectionFrame } from '../components/SectionFrame'
import { SplitHeading } from '../components/SplitHeading'
import { Swap } from '../components/Swap'
import { SECTION } from '../content/profile'
import { approach, githubProfile, repos } from '../content/repos'
import { useMorph } from '../morph/MorphContext'
import { landedOpacity } from '../morph/progress'
import { useTheme } from '../theme/ThemeContext'

const lessons = repos.map((repo) => ({
  key: repo.name,
  title: repo.name,
  body: (
    <>
      <p>{repo.lesson}</p>
      <p className="text-[15px] short:text-[1em]">{repo.activity}</p>
    </>
  ),
}))

export function GitHub() {
  const { repo } = useMorph()
  return (
    <SectionFrame
      section={SECTION.github}
      label="GitHub"
      textClass={`${BESIDE} w-[36vw] short:w-[39vw]`}
      drawing={<Staircase />}
    >
      <SplitHeading className={`${HEADING} tiny:text-[24px]!`}>What each experience taught me</SplitHeading>
      <p>{approach}</p>
      <Swap items={lessons} active={repo} />
      <a className="fill-link tiny:hidden" href={githubProfile}>
        See my GitHub
      </a>
    </SectionFrame>
  )
}

/** Labels for the steps the canvas draws. Pressing one sends the ball there. */
function Staircase() {
  const { scene, position, repo: current, scrollToRepo } = useMorph()
  const { theme } = useTheme()
  const opacity = useTransform(position, (p) => landedOpacity(p, SECTION.github))
  const { boxes, dates } = scene.stairs

  return (
    <motion.div style={{ opacity }}>
      {repos.map((repo, i) => (
        <button
          key={repo.name}
          type="button"
          aria-label={`${repo.name}: ${repo.label}`}
          aria-pressed={i === current}
          onClick={() => scrollToRepo(i)}
          className="absolute flex items-start justify-center rounded-t-[14px] pt-3.5 focus-visible:-outline-offset-[5px]"
          style={{
            left: boxes[i].x,
            top: boxes[i].y,
            width: boxes[i].w,
            height: boxes[i].h,
            color: theme.swatches[theme.stairs[i % 2]].text,
          }}
        >
          <span className="rotate-180 text-[clamp(14px,1.35vw,20px)] leading-none font-[750] whitespace-nowrap [writing-mode:vertical-rl]">
            {repo.label}
          </span>
        </button>
      ))}
      {repos.map(
        (repo, i) =>
          repo.year && (
            <span
              key={repo.name}
              className="absolute -translate-1/2 text-sm font-[650] max-[560px]:text-[13px]"
              style={{ left: dates[i][0], top: dates[i][1] }}
            >
              {repo.year}
            </span>
          ),
      )}
    </motion.div>
  )
}
