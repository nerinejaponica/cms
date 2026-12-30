import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { LoginLabel } from '@/common/constants/label/login'
import { SongLabel } from '@/common/constants/label/songs'
import { SongStatus } from '@/common/constants/song-status'
import App from '@/app'
import {
  mockDraftSongsKey,
  mockDraftTitle,
  mockEmptySongPage,
  mockMeKey,
  mockNotLoggedInMessage,
  mockPublishedDate,
  mockPublishedTitle,
  mockServerMessage,
  mockSession,
  mockSongPage,
  mockSongPath,
  mockSongsKey,
} from '@tests/components/pages/songs/__fixtures__'

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

function errorResponse(status: number, code: string, message: string) {
  return jsonResponse({ error: { code, message } }, status)
}

function mockApi(songs: () => Response, extra: Record<string, () => Response> = {}) {
  const routes: Record<string, () => Response> = {
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockSongsKey]: songs,
    ...extra,
  }
  const fetchMock = vi.fn<typeof fetch>(async (input, init) =>
    routes[`${init?.method ?? 'GET'} ${String(input)}`](),
  )
  vi.stubGlobal('fetch', fetchMock)
}

function renderSongs() {
  render(
    <MemoryRouter initialEntries={[mockSongPath]}>
      <App />
    </MemoryRouter>,
  )
}

test('lists the songs with their status and publish date', async () => {
  mockApi(() => jsonResponse(mockSongPage))

  renderSongs()

  const published = (await screen.findByText(mockPublishedTitle)).closest('tr') as HTMLElement
  const draft = screen.getByText(mockDraftTitle).closest('tr') as HTMLElement
  expect(within(published).getByText(SongLabel.PUBLISHED)).toBeInTheDocument()
  expect(within(published).getByText(mockPublishedDate)).toBeInTheDocument()
  expect(within(draft).getByText(SongLabel.DRAFT)).toBeInTheDocument()
  expect(within(draft).getByText(SongLabel.NOT_PUBLISHED)).toBeInTheDocument()
})

test('shows the empty state when there are no songs', async () => {
  mockApi(() => jsonResponse(mockEmptySongPage))

  renderSongs()

  await waitFor(() => expect(screen.getByText(SongLabel.EMPTY)).toBeVisible())
})

test('filters the songs by status and goes back to all', async () => {
  mockApi(() => jsonResponse(mockSongPage), {
    [mockDraftSongsKey]: () => jsonResponse(mockEmptySongPage),
  })
  renderSongs()
  await screen.findByText(mockPublishedTitle)

  const filter = screen.getByRole('combobox', { name: SongLabel.FILTER })
  await userEvent.selectOptions(filter, SongStatus.DRAFT)

  await waitFor(() => expect(screen.getByText(SongLabel.EMPTY_FILTERED)).toBeVisible())
  expect(filter).toHaveValue(SongStatus.DRAFT)
  await userEvent.selectOptions(filter, SongLabel.ALL)
  expect(await screen.findByText(mockPublishedTitle)).toBeInTheDocument()
})

test('shows the error and loads again on retry', async () => {
  const responses = [
    errorResponse(
      HttpStatusCode.INTERNAL_SERVER_ERROR,
      ApiErrorCode.UNKNOWN_ERROR,
      mockServerMessage,
    ),
    jsonResponse(mockSongPage),
  ]
  mockApi(() => responses.shift() as Response)

  renderSongs()
  expect(await screen.findByRole('alert')).toHaveTextContent(mockServerMessage)
  await userEvent.click(screen.getByRole('button', { name: SongLabel.RETRY }))

  expect(await screen.findByText(mockPublishedTitle)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: SongLabel.RETRY })).not.toBeInTheDocument()
})

test('returns to the login form when the session has expired', async () => {
  mockApi(() =>
    errorResponse(HttpStatusCode.UNAUTHORIZED, ApiErrorCode.UNAUTHORIZED, mockNotLoggedInMessage),
  )

  renderSongs()

  expect(await screen.findByRole('heading', { name: LoginLabel.TITLE })).toBeInTheDocument()
})
