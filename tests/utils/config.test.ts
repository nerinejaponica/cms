import { API_BASE_URL } from '@/utils/config'

test('API base URL is a relative path by default', () => {
  expect(API_BASE_URL.startsWith('/')).toBe(true)
})
