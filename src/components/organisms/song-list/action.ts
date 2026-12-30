import { SongLabel } from '@/common/constants/label/songs'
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

export function getSongListAction(songs: Song[]) {
  return {
    rows: songs.map((song) => ({
      id: song.id,
      title: song.title_ja,
      slug: song.slug,
      status: song.status,
      statusLabel: statusLabels[song.status],
      publishedText: toPublishedText(song.published_at),
    })),
  }
}
