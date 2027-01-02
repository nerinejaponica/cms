import { getSettings, saveSettings } from '@/data/settings/settings-api'
import { mockSettingsBody, mockSettingsValues } from '@tests/data/settings/__fixtures__'

function mockFetch(body: unknown) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body)))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('getSettings gets every setting', async () => {
  const fetchMock = mockFetch(mockSettingsBody)

  await expect(getSettings()).resolves.toEqual(mockSettingsBody)

  expect(fetchMock.mock.calls[0][0]).toBe('/api/settings')
})

test('saveSettings puts the values under settings', async () => {
  const fetchMock = mockFetch(mockSettingsBody)

  await saveSettings(mockSettingsValues)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('/api/admin/settings')
  expect(init?.method).toBe('PUT')
  expect(init?.body).toBe(JSON.stringify({ settings: mockSettingsValues }))
})
