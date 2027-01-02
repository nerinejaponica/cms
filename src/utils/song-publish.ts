import { SongLabel } from '@/common/constants/label/songs'
import { SongStatus } from '@/common/constants/song-status'
import type { LyricsDocument } from '@/common/models/lyrics'
import type { SongDetail } from '@/common/models/song'
import { toSongFormValues, toSongInput } from '@/utils/song-form'

export function toStatusInput(song: SongDetail, status: SongStatus) {
  const values = { ...toSongFormValues(song), status }

  return toSongInput(values, { cover_url: song.cover_url, media_links: song.media_links })
}

export function toPublishWarning({ stanzas }: LyricsDocument) {
  if (stanzas.length === 0) return SongLabel.LYRICS_EMPTY

  const untranslated = stanzas.some(
    ({ translations }) =>
      translations.length === 0 || translations.some(({ text }) => text.trim() === ''),
  )
  if (untranslated) return SongLabel.TRANSLATION_INCOMPLETE

  return ''
}
