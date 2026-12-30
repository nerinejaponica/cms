export const mockSession = { admin: { id: 1, email: 'admin@example.com' } }
export const mockMeKey = 'GET /api/auth/me'
export const mockSongsKey = 'GET /api/admin/songs?limit=15'
export const mockCreateKey = 'POST /api/admin/songs'
export const mockSongKey = 'GET /api/admin/songs/2'
export const mockUpdateKey = 'PUT /api/admin/songs/2'
export const mockCreatePath = '/songs/create'
export const mockEditPath = '/songs/2/edit'
export const mockSongPage = { data: [], next_cursor: null }
export const mockTitle = '夜に駆ける'
export const mockSlug = 'yoru-ni-kakeru'
export const mockSong = {
  id: 2,
  slug: 'yoru-ni-kakeru',
  title_ja: '夜に駆ける',
  title_romaji: null,
  title_id: null,
  cover_url: 'https://cdn.example.com/cover.jpg',
  year: 2019,
  album: null,
  description: null,
  lyricist: null,
  composer: null,
  media_links: { youtube: 'https://example.com/video' },
  status: 'published',
  published_at: '2026-12-01T03:00:00Z',
}
export const mockSlugTakenMessage = 'Slug sudah dipakai lagu lain.'
export const mockInvalidMessage = 'Data lagu tidak valid.'
export const mockRequiredMessage = 'wajib diisi'
export const mockNotFoundMessage = 'Lagu tidak ditemukan.'
export const mockOtherSongKey = 'GET /api/admin/songs/3'
export const mockOtherEditPath = '/songs/3/edit'
export const mockBackName = 'history back'
