import { HttpStatusCode } from '@/common/constants/http-status-code'
import { SongStatus } from '@/common/constants/song-status'
import { deleteSong, listSongs } from '@/data/songs/songs-api'
import {
  mockCursor,
  mockPublishedMessage,
  mockSongId,
  mockSongPage,
  mockSongsCursorUrl,
  mockSongsDraftUrl,
  mockSongsUrl,
  mockSongUrl,
} from '@tests/data/songs/__fixtures__'

function mockFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

test('listSongs gets the first page without a cursor', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSongPage))

  await expect(listSongs()).resolves.toEqual(mockSongPage)

  expect(fetchMock.mock.calls[0][0]).toBe(mockSongsUrl)
})

test('listSongs sends the cursor of the next page', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSongPage))

  await listSongs({ cursor: mockCursor })

  expect(fetchMock.mock.calls[0][0]).toBe(mockSongsCursorUrl)
})

test('listSongs leaves out values that are not set', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSongPage))

  await listSongs({ cursor: undefined, status: undefined })

  expect(fetchMock.mock.calls[0][0]).toBe(mockSongsUrl)
})

test('listSongs sends the status filter', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSongPage))

  await listSongs({ status: SongStatus.DRAFT })

  expect(fetchMock.mock.calls[0][0]).toBe(mockSongsDraftUrl)
})

test('deleteSong deletes by id and resolves on 204', async () => {
  const fetchMock = mockFetch(new Response(null, { status: HttpStatusCode.NO_CONTENT }))

  await expect(deleteSong(mockSongId)).resolves.toBeUndefined()

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockSongUrl)
  expect(init?.method).toBe('DELETE')
})

test('deleteSong rejects with the message for a published song', async () => {
  mockFetch(jsonResponse({ error: { code: 'song_published', message: mockPublishedMessage } }, 409))

  await expect(deleteSong(mockSongId)).rejects.toThrow(mockPublishedMessage)
})
