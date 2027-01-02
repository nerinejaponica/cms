export const mockSession = { admin: { id: 1, email: 'admin@example.com' } }
export const mockMeKey = 'GET /api/auth/me'
export const mockSettingsKey = 'GET /api/settings'
export const mockSaveKey = 'PUT /api/admin/settings'
export const mockSettingsPath = '/settings'
export const mockSettings = {
  data: {
    tagline: 'Lirik dan terjemahan lagu Jepang',
    repost_notice: 'Dilarang menyalin ulang terjemahan.',
  },
}
export const mockEmptySettings = { data: {} }
export const mockNewTagline = 'Lagu Jepang dalam bahasa Indonesia'
export const mockInvalidMessage = 'Pengaturan situs tidak valid.'
export const mockRequiredMessage = 'Wajib diisi.'
export const mockServerMessage = 'Terjadi kesalahan di server.'
