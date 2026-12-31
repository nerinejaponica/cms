import { generatePath } from 'react-router'

import { RoutePath } from '@/common/constants/route-path'
import { LyricsLabel } from '@/common/constants/label/lyrics'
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
      menuId: `song-actions-${song.id}`,
      triggerProps: {
        popoverTarget: `song-actions-${song.id}`,
        'aria-label': `${SongLabel.COLUMN_ACTION} ${song.title_ja}`,
        style: { anchorName: `--song-actions-${song.id}` },
      },
      menuProps: { style: { positionAnchor: `--song-actions-${song.id}` } },
      editProps: {
        to: generatePath(RoutePath.SONG_EDIT, { id: String(song.id) }),
        'aria-label': `${SongLabel.EDIT} ${song.title_ja}`,
      },
      lyricsProps: {
        to: generatePath(RoutePath.SONG_LYRICS, { id: String(song.id) }),
        'aria-label': `${LyricsLabel.TITLE} ${song.title_ja}`,
      },
      deleteProps: {
        hidden: song.status !== SongStatus.DRAFT,
        popoverTarget: `song-actions-${song.id}`,
        popoverTargetAction: 'hide' as const,
        'aria-label': `${SongLabel.DELETE} ${song.title_ja}`,
        onClick: () => onDelete(song),
      },
    })),
  }
}
