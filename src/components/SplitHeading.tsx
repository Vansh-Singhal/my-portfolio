import { Fragment, type CSSProperties } from 'react'

interface Props {
  as?: 'h1' | 'h2'
  children: string
  className?: string
}

/** A heading whose words swing up one after another as its section scrolls in. */
export function SplitHeading({ as: Tag = 'h2', children, className }: Props) {
  return (
    <Tag className={className}>
      {children.split(' ').map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="word" style={{ '--index': i } as CSSProperties}>
            {word}
          </span>
        </Fragment>
      ))}
    </Tag>
  )
}
