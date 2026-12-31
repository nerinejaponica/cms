export const mockSession = { admin: { id: 1, email: 'admin@example.com' } }
export const mockMeKey = 'GET /api/auth/me'
export const mockSongKey = 'GET /api/admin/songs/2'
export const mockLyricsKey = 'PUT /api/admin/songs/2/lyrics'
export const mockLyricsPath = '/songs/2/lyrics'
export const mockSong = {
  id: 2,
  title_ja: '夜に駆ける',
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
export const mockSavedLyrics = { ...mockSong, warnings: [] }
export const mockSecondLine = '静かに'
export const mockSecondTranslation = 'Dengan tenang'
export const mockInvalidMessage = 'Lirik tidak valid.'
export const mockNotFoundMessage = 'Lagu tidak ditemukan.'
export const mockMergedSong = {
  ...mockSong,
  lyrics: {
    schemaVersion: 1,
    stanzas: [
      {
        lines: [
          { ja: '{夜|よる}の{底|そこ}', romaji: 'yoru no soko' },
          { ja: '静かに', romaji: 'shizuka ni' },
        ],
        translations: [{ span: 2, text: 'Dasar malam yang tenang' }],
      },
    ],
  },
}
export const mockIssues = [
  { path: 'stanzas[0].lines[0].ja', message: 'kurung ruby { } tidak seimbang' },
  { path: 'stanzas[0].translations', message: 'total span 1 tidak sama dengan jumlah baris 2' },
  { path: 'footnotes', message: 'penanda [^2] dipakai tapi tidak ada di footnotes' },
]
export const mockWarning = {
  path: 'footnotes[0]',
  message: 'catatan kaki 1 ada di footnotes tapi tidak dipakai',
}
