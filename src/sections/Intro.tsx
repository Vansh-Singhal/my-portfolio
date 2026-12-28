import { ArrowRight } from '../components/icons'
import { BESIDE, SectionFrame } from '../components/SectionFrame'
import { SplitHeading } from '../components/SplitHeading'
import { profile, SECTION } from '../content/profile'
import { useMorph } from '../morph/MorphContext'

export function Intro() {
  const { scrollToSection } = useMorph()
  return (
    <SectionFrame section={SECTION.intro} label="Introduction" textClass={`${BESIDE} w-[48vw] stack:top-19`}>
      <SplitHeading
        as="h1"
        className="text-[clamp(52px,7.6vw,132px)] leading-[.88] stack:pr-11 stack:text-[clamp(50px,15vw,120px)] short:text-[clamp(40px,13vh,72px)]"
      >
        {profile.name}
      </SplitHeading>
      <p className="max-w-[min(23em,38vw)] text-xl leading-normal stack:max-w-[23em] stack:text-lg stack:leading-[1.42] short:max-w-[42vw] short:text-[clamp(14px,4vh,16px)] short:leading-snug">
        {profile.intro}
      </p>
      <button type="button" className="btn" onClick={() => scrollToSection(SECTION.projects)}>
        See what I’ve built <ArrowRight />
      </button>
    </SectionFrame>
  )
}
