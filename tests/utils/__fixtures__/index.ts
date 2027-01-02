export const mockApiBasePath = '/api'
export const mockMePath = '/auth/me'
export const mockLoginPath = '/auth/login'
export const mockItemPath = '/songs/1'

export const mockOkBody = { ok: true }
export const mockLoginBody = { email: 'admin@example.com' }
export const mockLoginRequestBody = '{"email":"admin@example.com"}'

export const mockJsonContentType = 'application/json'

export const mockUnauthorizedCode = 'unauthorized'
export const mockUnauthorizedMessage = 'No session'
export const mockValidationCode = 'invalid_input'
export const mockValidationMessage = 'Bad data'
export const mockValidationDetails = { fieldErrors: { title: ['Too long'] } }
export const mockMalformedErrorBody = { error: { code: 1 } }
export const mockHtmlBody = '<html>'
export const mockBadGatewayStatusText = 'Bad Gateway'
export const mockFetchFailedMessage = 'Failed to fetch'
export const mockAbortedMessage = 'Aborted'
export const mockEmptyLyrics = { schemaVersion: 1, stanzas: [] }
export const mockUntranslatedLyrics = {
  schemaVersion: 1,
  stanzas: [{ lines: [{ ja: '夜', romaji: 'yoru' }], translations: [{ span: 1, text: ' ' }] }],
}
export const mockCompleteLyrics = {
  schemaVersion: 1,
  stanzas: [{ lines: [{ ja: '夜', romaji: 'yoru' }], translations: [{ span: 1, text: 'Malam' }] }],
}
