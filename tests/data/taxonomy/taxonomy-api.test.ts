import { HttpStatusCode } from '@/common/constants/http-status-code'
import { TaxonomyKind } from '@/common/constants/taxonomy'
import {
  createTaxonomy,
  deleteTaxonomy,
  listArtists,
  listSources,
  listTags,
  updateTaxonomy,
} from '@/data/taxonomy/taxonomy-api'
import { mockArtists, mockSources, mockTagInput, mockTags } from '@tests/data/taxonomy/__fixtures__'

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

test('createTaxonomy posts to the admin list of its kind', async () => {
  const fetchMock = mockFetch(mockTags.data[0])

  await createTaxonomy(TaxonomyKind.TAGS, mockTagInput)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('/api/admin/tags')
  expect(init?.method).toBe('POST')
  expect(init?.body).toBe(JSON.stringify(mockTagInput))
})

test('updateTaxonomy puts one entry by id', async () => {
  const fetchMock = mockFetch(mockTags.data[0])

  await updateTaxonomy(TaxonomyKind.ARTISTS, 1, mockTagInput)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('/api/admin/artists/1')
  expect(init?.method).toBe('PUT')
})

test('deleteTaxonomy deletes one entry by id', async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(null, { status: HttpStatusCode.NO_CONTENT }))
  vi.stubGlobal('fetch', fetchMock)

  await expect(deleteTaxonomy(TaxonomyKind.SOURCES, 2)).resolves.toBeUndefined()

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('/api/admin/sources/2')
  expect(init?.method).toBe('DELETE')
})
