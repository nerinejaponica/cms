export const mockSession = { admin: { id: 1, email: 'admin@example.com' } }
export const mockMeKey = 'GET /api/auth/me'
export const mockSongsKey = 'GET /api/admin/songs?limit=15'
export const mockSongPath = '/songs'
export const mockServerMessage = 'Terjadi kesalahan pada server.'
export const mockNotLoggedInMessage = 'Silakan login terlebih dahulu.'
export const mockSongPage = {
  data: [
    {
      id: 2,
      slug: 'yoru-ni-kakeru',
      title_ja: '夜に駆ける',
      status: 'published',
      published_at: '2026-12-01T03:00:00Z',
    },
    { id: 1, slug: 'gunjou', title_ja: '群青', status: 'draft', published_at: null },
  ],
  next_cursor: null,
}
export const mockEmptySongPage = { data: [], next_cursor: null }
export const mockPublishedDate = '1 Des 2026'
export const mockPublishedTitle = '夜に駆ける'
export const mockDraftTitle = '群青'
export const mockDraftSongsKey = 'GET /api/admin/songs?status=draft&limit=15'
export const mockFirstSongPage = { ...mockSongPage, next_cursor: 'next-page' }
export const mockNextSongsKey = 'GET /api/admin/songs?cursor=next-page&limit=15'
export const mockOlderTitle = '怪物'
export const mockNextSongPage = {
  data: [{ id: 0, slug: 'kaibutsu', title_ja: '怪物', status: 'draft', published_at: null }],
  next_cursor: null,
}
export const mockDeleteDraftKey = 'DELETE /api/admin/songs/1'
export const mockDeleteDraftName = 'Hapus 群青'
export const mockDeletePublishedName = 'Hapus 夜に駆ける'
export const mockPublishedSongMessage =
  'Lagu masih published. Ubah ke draft dulu sebelum menghapus.'
