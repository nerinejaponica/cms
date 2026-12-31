import { HttpStatusCode } from '@/common/constants/http-status-code'
import { SongStatus } from '@/common/constants/song-status'
import {
  createSong,
  deleteSong,
  getSong,
  getSongLyrics,
  getSongRelations,
  listSongs,
  updateSong,
  updateSongLyrics,
  updateSongRelations,
} from '@/data/songs/songs-api'
import {
  mockCursor,
  mockLyricsInput,
  mockLyricsUrl,
  mockRelations,
  mockRelationsInput,
  mockRelationsUrl,
  mockSavedLyrics,
  mockSongLyrics,
  mockPublishedMessage,
  mockSlugTakenMessage,
  mockSongDetail,
  mockSongId,
  mockSongInput,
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

test('getSong gets one song by id', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSongDetail))

  await expect(getSong(mockSongId)).resolves.toEqual(mockSongDetail)

  expect(fetchMock.mock.calls[0][0]).toBe(mockSongUrl)
})

test('createSong posts the song', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSongDetail, 201))

  await expect(createSong(mockSongInput)).resolves.toEqual(mockSongDetail)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockSongsUrl)
  expect(init?.method).toBe('POST')
  expect(init?.body).toBe(JSON.stringify(mockSongInput))
})

test('updateSong puts the song by id', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSongDetail))

  await updateSong(mockSongId, mockSongInput)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockSongUrl)
  expect(init?.method).toBe('PUT')
  expect(init?.body).toBe(JSON.stringify(mockSongInput))
})

test('createSong rejects with the message for a taken slug', async () => {
  mockFetch(jsonResponse({ error: { code: 'slug_taken', message: mockSlugTakenMessage } }, 409))

  await expect(createSong(mockSongInput)).rejects.toThrow(mockSlugTakenMessage)
})

test('getSongLyrics reads the lyrics from the song detail', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSongLyrics))

  await expect(getSongLyrics(mockSongId)).resolves.toEqual(mockSongLyrics)

  expect(fetchMock.mock.calls[0][0]).toBe(mockSongUrl)
})

test('updateSongLyrics replaces the lyrics and returns the warnings', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSavedLyrics))

  await expect(updateSongLyrics(mockSongId, mockLyricsInput)).resolves.toEqual(mockSavedLyrics)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockLyricsUrl)
  expect(init?.method).toBe('PUT')
  expect(init?.body).toBe(JSON.stringify(mockLyricsInput))
})

test('getSongRelations reads the relations from the song detail', async () => {
  const fetchMock = mockFetch(jsonResponse(mockRelations))

  await expect(getSongRelations(mockSongId)).resolves.toEqual(mockRelations)

  expect(fetchMock.mock.calls[0][0]).toBe(mockSongUrl)
})

test('updateSongRelations sends the full set of ids', async () => {
  const fetchMock = mockFetch(jsonResponse(mockRelations))

  await updateSongRelations(mockSongId, mockRelationsInput)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockRelationsUrl)
  expect(init?.method).toBe('PUT')
  expect(init?.body).toBe(JSON.stringify(mockRelationsInput))
})
