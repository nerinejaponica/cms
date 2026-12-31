import { SongStatus } from '@/common/constants/song-status'

export const mockSongPage = {
  data: [
    {
      id: 2,
      slug: 'yoru-ni-kakeru',
      title_ja: '夜に駆ける',
      status: 'published',
      published_at: '2026-12-01T03:00:00Z',
    },
  ],
  next_cursor: 'next-page',
}
export const mockCursor = 'next-page'
export const mockSongsUrl = '/api/admin/songs'
export const mockSongsCursorUrl = '/api/admin/songs?cursor=next-page'
export const mockSongId = 2
export const mockSongUrl = '/api/admin/songs/2'
export const mockPublishedMessage = 'Lagu masih published. Ubah ke draft dulu sebelum menghapus.'
export const mockSongsDraftUrl = '/api/admin/songs?status=draft'
export const mockSongInput = {
  slug: 'yoru-ni-kakeru',
  title_ja: '夜に駆ける',
  title_romaji: 'Yoru ni Kakeru',
  title_id: null,
  cover_url: null,
  year: 2019,
  album: null,
  description: null,
  lyricist: 'Ayase',
  composer: 'Ayase',
  media_links: {},
  status: SongStatus.DRAFT,
}
export const mockSongDetail = { ...mockSongInput, id: 2, published_at: null }
export const mockSlugTakenMessage = 'Slug sudah dipakai lagu lain.'
export const mockLyricsUrl = '/api/admin/songs/2/lyrics'
export const mockLyricsInput = {
  lyrics: {
    schemaVersion: 1,
    stanzas: [
      {
        lines: [{ ja: '{夜|よる}の{底|そこ}', romaji: 'yoru no soko[^1]' }],
        translations: [{ span: 1, text: 'Dasar malam' }],
      },
    ],
  },
  footnotes: [{ id: 1, text: 'Yoru: malam.' }],
}
export const mockSongLyrics = { ...mockLyricsInput, id: 2, title_ja: '夜に駆ける' }
export const mockSavedLyrics = {
  ...mockLyricsInput,
  id: 2,
  warnings: [{ path: 'footnotes[0]', message: 'catatan kaki 1 tidak dipakai' }],
}
export const mockRelationsUrl = '/api/admin/songs/2/relations'
export const mockRelationsInput = { artist_ids: [1], source_ids: [], tag_ids: [3] }
export const mockRelations = {
  artists: [{ id: 1, slug: 'yoasobi', name_ja: 'YOASOBI', name_romaji: null }],
  sources: [],
  tags: [{ id: 3, slug: 'opening', name: 'Opening' }],
}
