export const mockSession = { admin: { id: 1, email: 'admin@example.com' } }
export const mockMeKey = 'GET /api/auth/me'
export const mockArtistsKey = 'GET /api/artists'
export const mockSourcesKey = 'GET /api/sources'
export const mockTagsKey = 'GET /api/tags'
export const mockTaxonomyPath = '/taxonomy'
export const mockArtists = {
  data: [{ id: 1, slug: 'hanazono-yuki', name_ja: '花園 雪', name_romaji: 'Hanazono Yuki' }],
}
export const mockSources = {
  data: [{ id: 2, slug: 'oshi-no-ko', name_ja: '推しの子', name_romaji: null, kind: 'anime' }],
}
export const mockEmptyList = { data: [] }
export const mockServerMessage = 'Terjadi kesalahan di server.'
export const mockArtistCreateKey = 'POST /api/admin/artists'
export const mockSourceUpdateKey = 'PUT /api/admin/sources/2'
export const mockSlugTakenMessage = 'Slug sudah dipakai sumber lain.'
export const mockNewArtist = {
  id: 3,
  slug: 'ikimono-gakari',
  name_ja: 'いきものがかり',
  name_romaji: 'Ikimono Gakari',
}
export const mockArtistDeleteKey = 'DELETE /api/admin/artists/1'
export const mockInUseMessage = 'Artis masih dipakai lagu.'
