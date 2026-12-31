import { listArtists, listSources, listTags } from '@/data/taxonomy/taxonomy-api'
import { mockArtists, mockSources, mockTags } from '@tests/data/taxonomy/__fixtures__'

function mockFetch(body: unknown) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body)))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('listArtists gets every artist', async () => {
  const fetchMock = mockFetch(mockArtists)

  await expect(listArtists()).resolves.toEqual(mockArtists)

  expect(fetchMock.mock.calls[0][0]).toBe('/api/artists')
})

test('listSources gets every source', async () => {
  const fetchMock = mockFetch(mockSources)

  await expect(listSources()).resolves.toEqual(mockSources)

  expect(fetchMock.mock.calls[0][0]).toBe('/api/sources')
})

test('listTags gets every tag', async () => {
  const fetchMock = mockFetch(mockTags)

  await expect(listTags()).resolves.toEqual(mockTags)

  expect(fetchMock.mock.calls[0][0]).toBe('/api/tags')
})
