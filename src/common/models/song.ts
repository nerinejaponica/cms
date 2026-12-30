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

export type SongInput = {
  slug: string
  title_ja: string
  title_romaji: string | null
  title_id: string | null
  cover_url: string | null
  year: number | null
  album: string | null
  description: string | null
  lyricist: string | null
  composer: string | null
  media_links: Record<string, unknown>
  status: SongStatus
}

export type SongDetail = SongInput & {
  id: number
  published_at: string | null
}

export type SongFormValues = {
  title_ja: string
  title_romaji: string
  title_id: string
  slug: string
  year: string
  album: string
  lyricist: string
  composer: string
  description: string
  status: SongStatus
}

export type SongKeptValues = Pick<SongInput, 'cover_url' | 'media_links'>
