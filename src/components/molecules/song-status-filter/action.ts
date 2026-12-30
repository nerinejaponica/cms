import type { ChangeEvent } from 'react'

import { SongLabel } from '@/common/constants/label/songs'
import { SongStatus } from '@/common/constants/song-status'

const options = [
  { value: '', label: SongLabel.ALL, status: undefined },
  { value: SongStatus.DRAFT, label: SongLabel.DRAFT, status: SongStatus.DRAFT },
  { value: SongStatus.PUBLISHED, label: SongLabel.PUBLISHED, status: SongStatus.PUBLISHED },
]

export function getSongStatusFilterAction(
  value: SongStatus | undefined,
  onChange: (status?: SongStatus) => void,
) {
  const onSelect = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(options.find((option) => option.value === event.currentTarget.value)?.status)
  }

  return { options, selectProps: { value: value ?? '', onChange: onSelect } }
}
