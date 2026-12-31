import { Fragment } from 'react'

import type { toSegments } from '@/utils/lyrics-markup'

export type MarkupProps = {
  segments: ReturnType<typeof toSegments>
}

export default function Markup({ segments }: MarkupProps) {
  return segments.map((segment) => (
    <Fragment key={segment.key}>
      <ruby>
        {segment.base}
        <rt>{segment.reading}</rt>
      </ruby>
      <sup>{segment.note}</sup>
    </Fragment>
  ))
}
