export const mockSession = { admin: { id: 1, email: 'admin@example.com' } }
export const mockMeKey = 'GET /api/auth/me'
export const mockSongsKey = 'GET /api/admin/songs'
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
export const mockDraftSongsKey = 'GET /api/admin/songs?status=draft'
