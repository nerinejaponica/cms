import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { LoginLabel } from '@/common/constants/label/login'
import { SongLabel } from '@/common/constants/label/songs'
import { SongStatus } from '@/common/constants/song-status'
import App from '@/app'
import {
  mockDeleteDraftKey,
  mockDeleteDraftName,
  mockDeletePublishedName,
  mockDraftDetail,
  mockDraftInput,
  mockDraftKey,
  mockDraftSaved,
  mockDraftSaveKey,
  mockDraftSongsKey,
  mockPublishedDetail,
  mockPublishedKey,
  mockPublishedSaveKey,
  mockPublishName,
  mockUnpublishName,
  mockDraftTitle,
  mockEmptySongPage,
  mockFirstSongPage,
  mockMeKey,
  mockNextSongPage,
  mockNextSongsKey,
  mockNotLoggedInMessage,
  mockOlderTitle,
  mockPublishedDate,
  mockPublishedSongMessage,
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
  return fetchMock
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

test('shows the error in the empty state when the list cannot be loaded', async () => {
  mockApi(() =>
    errorResponse(
      HttpStatusCode.INTERNAL_SERVER_ERROR,
      ApiErrorCode.UNKNOWN_ERROR,
      mockServerMessage,
    ),
  )

  renderSongs()

  expect(await screen.findByRole('alert')).toHaveTextContent(mockServerMessage)
  expect(screen.getByText(SongLabel.FAILED_DESCRIPTION)).toBeVisible()
})

test('returns to the login form when the session has expired', async () => {
  mockApi(() =>
    errorResponse(HttpStatusCode.UNAUTHORIZED, ApiErrorCode.UNAUTHORIZED, mockNotLoggedInMessage),
  )

  renderSongs()

  expect(await screen.findByRole('heading', { name: LoginLabel.TITLE })).toBeInTheDocument()
})

test('loads the next page when the end of the list is in view', async () => {
  mockApi(() => jsonResponse(mockFirstSongPage), {
    [mockNextSongsKey]: () => jsonResponse(mockNextSongPage),
  })

  renderSongs()

  expect(await screen.findByText(mockOlderTitle)).toBeInTheDocument()
  expect(screen.getByText(mockPublishedTitle)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: SongLabel.LOAD_MORE })).not.toBeInTheDocument()
})

test('stops loading after a failure until the button is clicked', async () => {
  const nextPage = vi
    .fn<() => Response>()
    .mockReturnValueOnce(
      errorResponse(
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ApiErrorCode.UNKNOWN_ERROR,
        mockServerMessage,
      ),
    )
    .mockReturnValue(jsonResponse(mockNextSongPage))
  mockApi(() => jsonResponse(mockFirstSongPage), { [mockNextSongsKey]: nextPage })
  renderSongs()

  const retry = await screen.findByRole('button', { name: SongLabel.LOAD_MORE })
  expect(screen.getByText(mockServerMessage)).toBeVisible()
  expect(nextPage).toHaveBeenCalledTimes(1)
  await userEvent.click(retry)

  expect(await screen.findByText(mockOlderTitle)).toBeInTheDocument()
})

async function confirmDraftDelete() {
  await userEvent.click(
    await screen.findByRole('button', { name: mockDeleteDraftName, hidden: true }),
  )
  const dialog = screen.getByRole('dialog', { name: SongLabel.DELETE_TITLE })
  await userEvent.click(within(dialog).getByRole('button', { name: SongLabel.DELETE }))
}

function findDeleteButton(name: string) {
  return screen.queryByLabelText(name)
}

test('offers to delete draft songs only', async () => {
  mockApi(() => jsonResponse(mockSongPage))

  renderSongs()

  await screen.findByText(mockPublishedTitle)
  expect(findDeleteButton(mockDeleteDraftName)).not.toHaveAttribute('hidden')
  expect(findDeleteButton(mockDeletePublishedName)).toHaveAttribute('hidden')
})

test('removes a draft song after the delete is confirmed', async () => {
  mockApi(() => jsonResponse(mockSongPage), {
    [mockDeleteDraftKey]: () => new Response(null, { status: HttpStatusCode.NO_CONTENT }),
  })
  renderSongs()

  await confirmDraftDelete()

  expect(await screen.findByText(SongLabel.DELETED)).toBeVisible()
  expect(findDeleteButton(mockDeleteDraftName)).not.toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('keeps the song when the delete is cancelled', async () => {
  mockApi(() => jsonResponse(mockSongPage))
  renderSongs()

  await userEvent.click(
    await screen.findByRole('button', { name: mockDeleteDraftName, hidden: true }),
  )
  await userEvent.click(screen.getByRole('button', { name: SongLabel.CANCEL }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByText(mockDraftTitle)).toBeInTheDocument()
})

test('reports why a song could not be deleted', async () => {
  mockApi(() => jsonResponse(mockSongPage), {
    [mockDeleteDraftKey]: () =>
      errorResponse(HttpStatusCode.CONFLICT, ApiErrorCode.UNKNOWN_ERROR, mockPublishedSongMessage),
  })
  renderSongs()

  await confirmDraftDelete()

  expect(await screen.findByText(mockPublishedSongMessage)).toBeVisible()
  expect(findDeleteButton(mockDeleteDraftName)).toBeInTheDocument()
})

function findSkeleton() {
  return screen
    .getByRole('table', { name: SongLabel.TITLE })
    .querySelector('tbody[aria-hidden="true"]')
}

test('shows skeleton rows while the songs are loading', async () => {
  mockApi(() => new Response(new ReadableStream()))

  renderSongs()

  await screen.findByRole('table', { name: SongLabel.TITLE })
  expect(findSkeleton()).toBeVisible()
})

test('hides the skeleton rows after the songs are loaded', async () => {
  mockApi(() => jsonResponse(mockSongPage))

  renderSongs()

  await screen.findByText(mockPublishedTitle)
  await waitFor(() => expect(findSkeleton()).not.toBeVisible())
})

test('shows the saved notice once and drops it from history', async () => {
  mockApi(() => jsonResponse(mockSongPage))
  function HistoryState() {
    return <output>{JSON.stringify(useLocation().state)}</output>
  }

  render(
    <MemoryRouter initialEntries={[{ pathname: mockSongPath, state: { notice: SongLabel.SAVED } }]}>
      <App />
      <HistoryState />
    </MemoryRouter>,
  )

  expect(await screen.findByText(SongLabel.SAVED)).toBeVisible()
  await waitFor(() => expect(screen.getByText('null')).toBeInTheDocument())
})

async function openStatusDialog(name: string, title: string) {
  await userEvent.click(await screen.findByRole('button', { name, hidden: true }))
  return screen.getByRole('dialog', { name: title })
}

test('publishes a draft after warning that its lyrics are empty', async () => {
  const fetchMock = mockApi(() => jsonResponse(mockSongPage), {
    [mockDraftKey]: () => jsonResponse(mockDraftDetail),
    [mockDraftSaveKey]: () => jsonResponse(mockDraftSaved),
  })
  renderSongs()

  const dialog = await openStatusDialog(mockPublishName, SongLabel.PUBLISH_TITLE)
  expect(await within(dialog).findByText(SongLabel.LYRICS_EMPTY)).toBeVisible()
  expect(within(dialog).getByText(SongLabel.SLUG_LOCK_NOTE)).toBeVisible()
  await userEvent.click(within(dialog).getByRole('button', { name: SongLabel.PUBLISH }))

  expect(await screen.findByText(SongLabel.PUBLISH_DONE)).toBeVisible()
  const draft = screen.getByText(mockDraftTitle, { selector: 'td' }).closest('tr') as HTMLElement
  expect(within(draft).getByText(SongLabel.PUBLISHED)).toBeInTheDocument()
  const body = fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT')?.[1]?.body
  expect(JSON.parse(String(body))).toEqual(mockDraftInput)
})

test('takes a published song back to draft', async () => {
  mockApi(() => jsonResponse(mockSongPage), {
    [mockPublishedKey]: () => jsonResponse(mockPublishedDetail),
    [mockPublishedSaveKey]: () => jsonResponse({ ...mockPublishedDetail, status: 'draft' }),
  })
  renderSongs()

  const dialog = await openStatusDialog(mockUnpublishName, SongLabel.UNPUBLISH_TITLE)
  await userEvent.click(within(dialog).getByRole('button', { name: SongLabel.UNPUBLISH }))

  expect(await screen.findByText(SongLabel.UNPUBLISH_DONE)).toBeVisible()
  expect(findDeleteButton(mockDeletePublishedName)).not.toHaveAttribute('hidden')
})

test('keeps the status and says why when publishing fails', async () => {
  mockApi(() => jsonResponse(mockSongPage), {
    [mockDraftKey]: () => jsonResponse(mockDraftDetail),
    [mockDraftSaveKey]: () =>
      errorResponse(
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ApiErrorCode.UNKNOWN_ERROR,
        mockServerMessage,
      ),
  })
  renderSongs()

  const dialog = await openStatusDialog(mockPublishName, SongLabel.PUBLISH_TITLE)
  await within(dialog).findByText(SongLabel.LYRICS_EMPTY)
  await userEvent.click(within(dialog).getByRole('button', { name: SongLabel.PUBLISH }))

  expect(await screen.findByText(mockServerMessage)).toBeVisible()
  expect(screen.getByRole('button', { name: mockPublishName, hidden: true })).toBeInTheDocument()
})

test('keeps the publish dialog open when it is closed during the request', async () => {
  mockApi(() => jsonResponse(mockSongPage), {
    [mockPublishedKey]: () => new Response(new ReadableStream()),
  })
  renderSongs()
  const dialog = await openStatusDialog(mockUnpublishName, SongLabel.UNPUBLISH_TITLE)
  await userEvent.click(within(dialog).getByRole('button', { name: SongLabel.UNPUBLISH }))

  dialog.removeAttribute('open')
  fireEvent(dialog, new Event('close'))

  expect(dialog).toHaveAttribute('open')
})

test('does not open the add form when the list cannot be loaded', async () => {
  mockApi(() =>
    errorResponse(
      HttpStatusCode.INTERNAL_SERVER_ERROR,
      ApiErrorCode.UNKNOWN_ERROR,
      mockServerMessage,
    ),
  )
  renderSongs()
  await screen.findByRole('alert')
  const add = screen.getByRole('link', { name: SongLabel.ADD })

  await userEvent.click(add)

  expect(add).toHaveAttribute('aria-disabled', 'true')
  expect(screen.getByRole('heading', { name: SongLabel.TITLE })).toBeInTheDocument()
})
