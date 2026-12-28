import { BESIDE, HEADING, SectionFrame } from '../components/SectionFrame'
import { ArrowOut } from '../components/icons'
import { SplitHeading } from '../components/SplitHeading'
import { profile, SECTION } from '../content/profile'

export function About() {
  return (
    <SectionFrame section={SECTION.about} label="About" textClass={`${BESIDE} w-[33vw] short:w-[35vw]`}>
      <SplitHeading className={HEADING}>Design and engineering, in tune</SplitHeading>
      <p>{profile.about}</p>
      <ul>
        {profile.timeline.map((item) => (
          <li
            key={item.what}
            className="flex flex-wrap justify-between gap-x-4 border-t-[1.5px] border-on-ground/35 py-[9px] max-[560px]:py-[5px] max-[560px]:text-[15px] short:py-1"
          >
            <b>
              {item.what}
              {item.link && (
                <a className="fill-link ml-0 inline-flex items-center gap-1 px-1 py-0.5" href={item.link.href}>
                  {item.link.label} <ArrowOut />
                </a>
              )}
            </b>
            <span>{item.detail}</span>
          </li>
        ))}
      </ul>
    </SectionFrame>
  )
}
