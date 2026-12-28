import { motion } from 'motion/react'
import type { ReactNode } from 'react'

interface Props {
  items: { key: string; title: string; body: ReactNode }[]
  active: number
}

/** Shows one item at a time. All of them share one grid cell, so the text around never jumps. */
export function Swap({ items, active }: Props) {
  return (
    <div className="grid" aria-live="polite">
      {items.map((item, i) => {
        const shown = i === active
        return (
          <motion.article
            key={item.key}
            aria-hidden={!shown}
            data-shown={shown}
            className="col-start-1 row-start-1 grid content-start gap-3.5 short:gap-1.5"
            initial={false}
            animate={
              shown
                ? { opacity: 1, y: 0, visibility: 'visible' }
                : { opacity: 0, y: i < active ? -18 : 18, transitionEnd: { visibility: 'hidden' } }
            }
            // the old words are nearly gone before the new ones show
            transition={{
              y: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] },
              opacity: shown ? { duration: 0.35, delay: 0.08 } : { duration: 0.16 },
            }}
          >
            <h3 className="text-[clamp(22px,2vw,30px)] leading-[1.1] font-extrabold [font-stretch:112%] short:text-lg">
              {item.title}
            </h3>
            {item.body}
          </motion.article>
        )
      })}
    </div>
  )
}
