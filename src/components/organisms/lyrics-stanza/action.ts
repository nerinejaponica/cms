import type { ChangeEvent } from 'react'

import { LyricsLabel } from '@/common/constants/label/lyrics'
import type { StanzaErrors, StanzaForm } from '@/common/models/lyrics'

export function getLyricsStanzaAction(
  stanza: StanzaForm,
  number: number,
  onChange: (stanza: StanzaForm) => void,
  errors: StanzaErrors = { japanese: '', translation: '' },
) {
  const name = `${LyricsLabel.STANZA} ${number}`
  const texts = [stanza.japanese, stanza.romaji, stanza.translation]
  const rows = Math.max(4, ...texts.map((text) => text.split('\n').length))

  function toColumn(
    field: 'japanese' | 'romaji' | 'translation',
    label: LyricsLabel,
    placeholder: LyricsLabel,
    error = '',
  ) {
    const value = stanza[field]
    let count = 0
    if (value !== '') count = value.replace(/\n+$/, '').split('\n').length

    const errorId = `stanza-${stanza.key}-${field}-error`
    let describedBy: string | undefined
    if (error !== '') describedBy = errorId

    return {
      label,
      error,
      errorProps: { id: errorId, hidden: error === '' },
      count: `${count} ${LyricsLabel.LINE_COUNT}`,
      control: {
        rows,
        wrap: 'off',
        value,
        placeholder,
        'aria-invalid': error !== '',
        'aria-describedby': describedBy,
        'aria-label': `${name}, ${label}`,
        onChange: (event: ChangeEvent<HTMLTextAreaElement>) =>
          onChange({ ...stanza, [field]: event.currentTarget.value }),
      },
    }
  }

  return {
    name,
    japanese: toColumn(
      'japanese',
      LyricsLabel.JAPANESE,
      LyricsLabel.JAPANESE_PLACEHOLDER,
      errors.japanese,
    ),
    romaji: toColumn('romaji', LyricsLabel.ROMAJI, LyricsLabel.ROMAJI_PLACEHOLDER),
    translation: toColumn(
      'translation',
      LyricsLabel.TRANSLATION,
      LyricsLabel.TRANSLATION_PLACEHOLDER,
      errors.translation,
    ),
  }
}
