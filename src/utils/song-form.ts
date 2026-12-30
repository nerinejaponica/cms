import { SongStatus } from '@/common/constants/song-status'
import type { SongDetail, SongFormValues, SongInput, SongKeptValues } from '@/common/models/song'

export const emptySongFormValues: SongFormValues = {
  title_ja: '',
  title_romaji: '',
  title_id: '',
  slug: '',
  year: '',
  album: '',
  lyricist: '',
  composer: '',
  description: '',
  status: SongStatus.DRAFT,
}

function toOptional(value: string) {
  const text = value.trim()
  if (text === '') return null

  return text
}

export function toSongInput(values: SongFormValues, kept: SongKeptValues): SongInput {
  let year: number | null = null
  if (values.year !== '') year = Number(values.year)

  return {
    ...kept,
    title_ja: values.title_ja,
    title_romaji: toOptional(values.title_romaji),
    title_id: toOptional(values.title_id),
    slug: values.slug,
    year,
    album: toOptional(values.album),
    lyricist: toOptional(values.lyricist),
    composer: toOptional(values.composer),
    description: toOptional(values.description),
    status: values.status,
  }
}

export function toSongFormValues(song: SongDetail): SongFormValues {
  return {
    title_ja: song.title_ja,
    title_romaji: song.title_romaji ?? '',
    title_id: song.title_id ?? '',
    slug: song.slug,
    year: String(song.year ?? ''),
    album: song.album ?? '',
    lyricist: song.lyricist ?? '',
    composer: song.composer ?? '',
    description: song.description ?? '',
    status: song.status,
  }
}
