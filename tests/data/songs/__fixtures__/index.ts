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
