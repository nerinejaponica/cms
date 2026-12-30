import { SongLabel } from '@/common/constants/label/songs'
import { Skeleton } from '@/common/constants/skeleton'
import { SongStatus } from '@/common/constants/song-status'
import type { Song } from '@/common/models/song'

const statusLabels: Record<SongStatus, SongLabel> = {
  [SongStatus.DRAFT]: SongLabel.DRAFT,
  [SongStatus.PUBLISHED]: SongLabel.PUBLISHED,
}

function toPublishedText(publishedAt: string | null) {
  if (publishedAt === null) return SongLabel.NOT_PUBLISHED

  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(publishedAt))
}

const skeletonRows = Array.from({ length: Skeleton.SONG_ROWS }, (_, index) => index)

export function getSongListAction(songs: Song[], loading: boolean, onDelete: (song: Song) => void) {
  return {
    skeletonRows,
    skeletonProps: { hidden: !loading },
    rows: songs.map((song) => ({
      id: song.id,
      title: song.title_ja,
      slug: song.slug,
      status: song.status,
      statusLabel: statusLabels[song.status],
      publishedText: toPublishedText(song.published_at),
      deleteProps: {
        hidden: song.status !== SongStatus.DRAFT,
        'aria-label': `${SongLabel.DELETE} ${song.title_ja}`,
        onClick: () => onDelete(song),
      },
    })),
  }
}
