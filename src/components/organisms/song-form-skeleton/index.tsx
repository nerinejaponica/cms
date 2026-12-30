import { SongLabel } from '@/common/constants/label/songs'
import { Skeleton as SkeletonCount } from '@/common/constants/skeleton'
import Skeleton from '@/components/atoms/skeleton'

import styles from './styles.module.css'

const rows = Array.from({ length: SkeletonCount.SONG_FORM_ROWS }, (_, index) => index)

export type SongFormSkeletonProps = {
  hidden: boolean
}

export default function SongFormSkeleton({ hidden }: SongFormSkeletonProps) {
  return (
    <div role="status" aria-label={SongLabel.LOADING_SONG} hidden={hidden}>
      <Skeleton className={styles.title} />
      <div className={styles.box}>
        {rows.map((row) => (
          <div key={row} className={styles.row}>
            <Skeleton className={styles.label} />
            <Skeleton className={styles.input} />
          </div>
        ))}
      </div>
    </div>
  )
}
