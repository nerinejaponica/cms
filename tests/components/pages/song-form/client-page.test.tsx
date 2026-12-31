import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useNavigate } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { NavigationLabel } from '@/common/constants/label/navigation'
import { SongLabel } from '@/common/constants/label/songs'
import App from '@/app'
import {
  mockBackName,
  mockCreateKey,
  mockEditPath,
  mockInvalidMessage,
  mockMeKey,
  mockCreatePath,
  mockNotFoundMessage,
  mockOtherEditPath,
  mockOtherSongKey,
  mockRequiredMessage,
  mockSession,
  mockSlug,
  mockSlugTakenMessage,
  mockSong,
  mockSongKey,
  mockSongPage,
  mockSongsKey,
  mockTitle,
  mockUpdateKey,
} from '@tests/components/pages/song-form/__fixtures__'

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

function errorResponse(status: number, code: string, message: string, details?: unknown) {
  return jsonResponse({ error: { code, message, details } }, status)
}

function renderAt(path: string, routes: Record<string, () => Response | Promise<Response>>) {
  const all: Record<string, () => Response | Promise<Response>> = {
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockSongsKey]: () => jsonResponse(mockSongPage),
    ...routes,
  }
  const fetchMock = vi.fn<typeof fetch>(async (input, init) =>
    all[`${init?.method ?? 'GET'} ${String(input)}`](),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return fetchMock
}

async function fillRequired() {
  await userEvent.type(await screen.findByLabelText(SongLabel.TITLE_JA), mockTitle)
  await userEvent.type(screen.getByLabelText(SongLabel.COLUMN_SLUG), mockSlug)
}

test('creates a song and goes back to the list with a notice', async () => {
  const fetchMock = renderAt(mockCreatePath, {
    [mockCreateKey]: () => jsonResponse(mockSong, HttpStatusCode.OK),
  })
  await fillRequired()
  await userEvent.type(screen.getByLabelText(SongLabel.YEAR), '20a19')

  await userEvent.click(screen.getByRole('button', { name: SongLabel.SAVE }))

  expect(await screen.findByText(SongLabel.SAVED)).toBeVisible()
  const body = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')?.[1]?.body
  expect(JSON.parse(String(body))).toMatchObject({ title_ja: mockTitle, year: 2019, album: null })
})

test('focuses the invalid field and shows its error without a toast', async () => {
  renderAt(mockCreatePath, {
    [mockCreateKey]: () =>
      errorResponse(
        HttpStatusCode.UNPROCESSABLE_ENTITY,
        ApiErrorCode.VALIDATION_FAILED,
        mockInvalidMessage,
        { title_ja: mockRequiredMessage },
      ),
  })

  await userEvent.click(await screen.findByRole('button', { name: SongLabel.SAVE }))

  expect(await screen.findByText(mockRequiredMessage)).toBeVisible()
  expect(screen.getByLabelText(SongLabel.TITLE_JA)).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByLabelText(SongLabel.TITLE_JA)).toHaveFocus()
  expect(screen.queryByText(mockInvalidMessage)).not.toBeInTheDocument()
})

test('shows a taken slug under the slug field', async () => {
  renderAt(mockCreatePath, {
    [mockCreateKey]: () =>
      errorResponse(HttpStatusCode.CONFLICT, ApiErrorCode.SLUG_TAKEN, mockSlugTakenMessage),
  })
  await fillRequired()

  await userEvent.click(screen.getByRole('button', { name: SongLabel.SAVE }))

  await waitFor(() =>
    expect(screen.getByLabelText(SongLabel.COLUMN_SLUG)).toHaveAccessibleDescription(
      mockSlugTakenMessage,
    ),
  )
})

test('locks the slug of a published song and keeps its cover and links', async () => {
  const fetchMock = renderAt(mockEditPath, {
    [mockSongKey]: () => jsonResponse(mockSong),
    [mockUpdateKey]: () => jsonResponse(mockSong),
  })
  await waitFor(() => expect(screen.getByLabelText(SongLabel.TITLE_JA)).toHaveValue(mockTitle))

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(mockTitle)
  expect(screen.getByLabelText(SongLabel.COLUMN_SLUG)).toHaveAttribute('readonly')
  await userEvent.click(screen.getByRole('button', { name: SongLabel.SAVE }))

  expect(await screen.findByText(SongLabel.SAVED)).toBeVisible()
  const body = fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT')?.[1]?.body
  expect(JSON.parse(String(body))).toMatchObject({
    cover_url: mockSong.cover_url,
    media_links: mockSong.media_links,
  })
})

test('explains when the song cannot be loaded', async () => {
  renderAt(mockEditPath, {
    [mockSongKey]: () => errorResponse(404, ApiErrorCode.UNKNOWN_ERROR, mockNotFoundMessage),
  })

  expect(await screen.findByText(mockNotFoundMessage)).toBeVisible()
  expect(screen.queryByRole('button', { name: SongLabel.SAVE })).not.toBeInTheDocument()
})

test('stays away from the list when a save finishes after leaving the form', async () => {
  let respond: (response: Response) => void = () => {}
  const save = new Promise<Response>((resolve) => {
    respond = resolve
  })
  renderAt(mockCreatePath, { [mockCreateKey]: () => save })
  await fillRequired()
  await userEvent.click(screen.getByRole('button', { name: SongLabel.SAVE }))
  const breadcrumb = screen.getByRole('navigation', { name: NavigationLabel.BREADCRUMB })
  await userEvent.click(within(breadcrumb).getByRole('link', { name: SongLabel.TITLE }))

  await act(async () => respond(jsonResponse(mockSong)))

  expect(screen.queryByText(SongLabel.SAVED)).not.toBeInTheDocument()
})

test('clears the previous song when the edited song changes', async () => {
  function HistoryBack() {
    const navigate = useNavigate()
    return <button onClick={() => navigate(-1)}>{mockBackName}</button>
  }
  const routes: Record<string, () => Response | Promise<Response>> = {
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockSongKey]: () => jsonResponse(mockSong),
    [mockOtherSongKey]: () => new Promise<Response>(() => {}),
  }
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (input) => routes[`GET ${String(input)}`]()),
  )
  render(
    <MemoryRouter initialEntries={[mockOtherEditPath, mockEditPath]} initialIndex={1}>
      <App />
      <HistoryBack />
    </MemoryRouter>,
  )
  await waitFor(() => expect(screen.getByLabelText(SongLabel.TITLE_JA)).toHaveValue(mockTitle))

  await userEvent.click(screen.getByRole('button', { name: mockBackName }))

  expect(screen.getByLabelText(SongLabel.TITLE_JA)).toHaveValue('')
})
