import type { ChangeEvent, KeyboardEvent } from 'react'

import { LyricsLabel } from '@/common/constants/label/lyrics'
import type { Footnote } from '@/common/models/lyrics'
import { toLastFootnoteId } from '@/utils/lyrics-form'

export function getLyricsFootnotesAction(
  footnotes: Footnote[],
  lastId: number,
  onChange: (footnotes: Footnote[]) => void,
) {
  function update(id: number, text: string) {
    const next = footnotes.map((footnote) => {
      if (footnote.id !== id) return footnote

      return { id, text }
    })
    onChange(next)
  }

  function keepFormOpen(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return

    event.preventDefault()
  }

  return {
    rows: footnotes.map((footnote) => {
      const label = `${LyricsLabel.FOOTNOTES} ${footnote.id}`

      return {
        id: footnote.id,
        marker: `[^${footnote.id}]`,
        textProps: {
          value: footnote.text,
          placeholder: LyricsLabel.FOOTNOTE_PLACEHOLDER,
          'aria-label': label,
          onKeyDown: keepFormOpen,
          onChange: (event: ChangeEvent<HTMLInputElement>) =>
            update(footnote.id, event.currentTarget.value),
        },
        removeProps: {
          'aria-label': `${LyricsLabel.REMOVE} ${label}`,
          onClick: () => onChange(footnotes.filter((item) => item.id !== footnote.id)),
        },
      }
    }),
    onAdd: () =>
      onChange([...footnotes, { id: toLastFootnoteId(footnotes, lastId) + 1, text: '' }]),
  }
}
