import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { BESIDE, SectionFrame } from '../components/SectionFrame'
import { SplitHeading } from '../components/SplitHeading'
import { profile, SECTION } from '../content/profile'
import { useMorph } from '../morph/MorphContext'

export function Contact() {
  const { scrollToSection } = useMorph()
  return (
    <SectionFrame section={SECTION.contact} label="Contact" textClass={`${BESIDE} w-[46vw]`}>
      <SplitHeading className="text-[clamp(40px,6vw,104px)] leading-none stack:pr-11 stack:text-[clamp(36px,10.5vw,92px)] short:text-[clamp(28px,9vh,50px)]">
        Want to connect with me?
      </SplitHeading>
      <p className="text-[clamp(20px,2.6vw,36px)] font-[750] wrap-anywhere [font-stretch:108%]">{profile.email}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
        <CopyEmail />
        {profile.links.map((link) => (
          <a key={link.label} className="fill-link" href={link.href} target="_blank" rel="noreferrer">
            {link.label}
          </a>
        ))}
      </div>
      <button type="button" className="fill-link" onClick={() => scrollToSection(SECTION.intro)}>
        Back to the start
      </button>
    </SectionFrame>
  )
}

function CopyEmail() {
  const { reduced } = useMorph()
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), 2200)
    return () => clearTimeout(timer)
  }, [result])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setResult('copied')
    } catch {
      setResult('failed')
    }
  }

  return (
    <button type="button" className="btn" onClick={copy}>
      {result === 'copied' && (
        <svg
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <motion.path
            d="M3 9.500l4 4 8-9"
            initial={{ pathLength: reduced ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.42, ease: 'easeOut' }}
          />
        </svg>
      )}
      <span aria-live="polite">
        {result === 'copied' ? 'Copied' : result === 'failed' ? 'Select the address above' : 'Copy email'}
      </span>
    </button>
  )
}
