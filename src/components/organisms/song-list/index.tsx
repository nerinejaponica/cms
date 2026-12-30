import { IconPath } from '@/common/constants/icon-path'
import { SongLabel } from '@/common/constants/label/songs'
import type { SongStatus } from '@/common/constants/song-status'
import type { Song } from '@/common/models/song'
import Icon from '@/components/atoms/icon'
import SongStatusFilter from '@/components/molecules/song-status-filter'

import { getSongListAction } from './action'
import styles from './styles.module.css'

export type SongListProps = {
  songs: Song[]
  status?: SongStatus
  loading: boolean
  onStatusChange: (status?: SongStatus) => void
  onDelete: (song: Song) => void
}

export default function SongList({
  songs,
  status,
  loading,
  onStatusChange,
  onDelete,
}: SongListProps) {
  const { rows, skeletonRows, skeletonProps } = getSongListAction(songs, loading, onDelete)

  return (
    <div className={styles.wrapper}>
      <table className={styles.table} aria-label={SongLabel.TITLE}>
        <thead>
          <tr>
            <th scope="col">{SongLabel.COLUMN_TITLE}</th>
            <th scope="col" className={styles.slug}>
              {SongLabel.COLUMN_SLUG}
            </th>
            <th scope="col" aria-label={SongLabel.COLUMN_STATUS}>
              <SongStatusFilter value={status} onChange={onStatusChange} />
            </th>
            <th scope="col" className={styles.date}>
              {SongLabel.COLUMN_PUBLISHED_AT}
            </th>
            <th scope="col" aria-label={SongLabel.COLUMN_ACTION} />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className={styles.title} lang="ja">
                {row.title}
              </td>
              <td className={styles.slug}>{row.slug}</td>
              <td>
                <span className={styles.status} data-status={row.status}>
                  {row.statusLabel}
                </span>
              </td>
              <td className={styles.date}>{row.publishedText}</td>
              <td>
                <button type="button" className={styles.delete} {...row.deleteProps}>
                  <Icon path={IconPath.TRASH} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
        <tbody aria-hidden="true" {...skeletonProps}>
          {skeletonRows.map((row) => (
            <tr key={row}>
              <td>
                <span className={styles.skeleton} />
              </td>
              <td className={styles.slug}>
                <span className={styles.skeleton} />
              </td>
              <td>
                <span className={`${styles.skeleton} ${styles.badge}`} />
              </td>
              <td className={styles.date}>
                <span className={styles.skeleton} />
              </td>
              <td>
                <span className={`${styles.skeleton} ${styles.square}`} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
