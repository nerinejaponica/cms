import { SongLabel } from '@/common/constants/label/songs'
import type { SongStatus } from '@/common/constants/song-status'

import { getSongStatusFilterAction } from './action'
import styles from './styles.module.css'

export type SongStatusFilterProps = {
  value?: SongStatus
  onChange: (status?: SongStatus) => void
}

export default function SongStatusFilter({ value, onChange }: SongStatusFilterProps) {
  const { options, selectProps } = getSongStatusFilterAction(value, onChange)

  return (
    <select className={styles.select} aria-label={SongLabel.FILTER} {...selectProps}>
      <button type="button">{SongLabel.COLUMN_STATUS}</button>
      {options.map((option) => (
        <option key={option.label} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
