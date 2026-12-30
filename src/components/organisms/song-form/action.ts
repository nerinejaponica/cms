import type { ChangeEvent } from 'react'

import { SongField } from '@/common/constants/field/song'
import { SongLabel } from '@/common/constants/label/songs'
import { SongStatus } from '@/common/constants/song-status'
import type { SongFormValues } from '@/common/models/song'
import { getInputFieldMessageAction } from '@/components/molecules/input-field-message/action'

type ControlEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>

const statusOptions = [
  { value: SongStatus.DRAFT, label: SongLabel.DRAFT },
  { value: SongStatus.PUBLISHED, label: SongLabel.PUBLISHED },
]

export function getSongFormAction(
  values: SongFormValues,
  errors: Record<string, string>,
  slugLocked: boolean,
  onChange: (field: SongField, value: string) => void,
) {
  function toField(name: SongField, label: SongLabel, placeholder?: SongLabel) {
    const message = errors[name] ?? ''
    const { describedBy, messageProps } = getInputFieldMessageAction(name, message)

    return {
      field: { id: name, label, message, messageProps },
      control: {
        id: name,
        name,
        placeholder,
        value: values[name],
        'aria-invalid': message !== '',
        'aria-describedby': describedBy,
        onChange: (event: ControlEvent) => onChange(name, event.currentTarget.value),
      },
    }
  }

  const year = toField(SongField.YEAR, SongLabel.YEAR, SongLabel.YEAR_PLACEHOLDER)
  const onYearChange = (event: ControlEvent) => {
    onChange(SongField.YEAR, event.currentTarget.value.replace(/\D/g, '').slice(0, 4))
  }

  let slugHint = SongLabel.SLUG_HINT
  if (slugLocked) slugHint = SongLabel.SLUG_LOCKED_HINT
  const slug = toField(SongField.SLUG, SongLabel.COLUMN_SLUG, SongLabel.SLUG_PLACEHOLDER)

  return {
    titleJa: toField(SongField.TITLE_JA, SongLabel.TITLE_JA, SongLabel.TITLE_JA_PLACEHOLDER),
    titleRomaji: toField(
      SongField.TITLE_ROMAJI,
      SongLabel.TITLE_ROMAJI,
      SongLabel.TITLE_ROMAJI_PLACEHOLDER,
    ),
    titleId: toField(SongField.TITLE_ID, SongLabel.TITLE_ID, SongLabel.TITLE_ID_PLACEHOLDER),
    slug: {
      field: { ...slug.field, hint: slugHint },
      control: { ...slug.control, readOnly: slugLocked },
    },
    year: { field: year.field, control: { ...year.control, onChange: onYearChange } },
    album: toField(SongField.ALBUM, SongLabel.ALBUM, SongLabel.ALBUM_PLACEHOLDER),
    lyricist: toField(SongField.LYRICIST, SongLabel.LYRICIST, SongLabel.LYRICIST_PLACEHOLDER),
    composer: toField(SongField.COMPOSER, SongLabel.COMPOSER, SongLabel.COMPOSER_PLACEHOLDER),
    description: toField(
      SongField.DESCRIPTION,
      SongLabel.DESCRIPTION,
      SongLabel.DESCRIPTION_PLACEHOLDER,
    ),
    status: toField(SongField.STATUS, SongLabel.COLUMN_STATUS),
    statusOptions,
  }
}
