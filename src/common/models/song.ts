import type { SongStatus } from '@/common/constants/song-status'

export type Song = {
  id: number
  slug: string
  title_ja: string
  status: SongStatus
  published_at: string | null
}

export type SongPage = {
  data: Song[]
  next_cursor: string | null
}

export type SongQuery = {
  cursor?: string
  status?: SongStatus
  limit?: number
}
