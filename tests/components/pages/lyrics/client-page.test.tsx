import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { LyricsLabel } from '@/common/constants/label/lyrics'
import { NavigationLabel } from '@/common/constants/label/navigation'
import { SongLabel } from '@/common/constants/label/songs'
import App from '@/app'
import {
  mockInvalidMessage,
  mockIssues,
  mockLyricsKey,
  mockLyricsPath,
  mockMeKey,
  mockMergedSong,
  mockNotFoundMessage,
  mockSavedLyrics,
  mockSecondLine,
  mockSecondTranslation,
  mockSession,
  mockSong,
  mockSongKey,
  mockWarning,
} from '@tests/components/pages/lyrics/__fixtures__'

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

function errorResponse(status: number, message: string) {
  return jsonResponse({ error: { code: ApiErrorCode.UNKNOWN_ERROR, message } }, status)
}

function renderLyrics(routes: Record<string, () => Response>) {
  const all: Record<string, () => Response> = {
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockSongKey]: () => jsonResponse(mockSong),
    ...routes,
  }
  const fetchMock = vi.fn<typeof fetch>(async (input, init) =>
    all[`${init?.method ?? 'GET'} ${String(input)}`](),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(
    <MemoryRouter initialEntries={[mockLyricsPath]}>
      <App />
    </MemoryRouter>,
  )
  return fetchMock
}

function sentBody(fetchMock: ReturnType<typeof renderLyrics>) {
  return JSON.parse(
    String(fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT')?.[1]?.body),
  )
}

const firstLine = `${LyricsLabel.STANZA} 1, ${LyricsLabel.JAPANESE}`
const firstTranslation = `${LyricsLabel.STANZA} 1, ${LyricsLabel.TRANSLATION}`

test('saves the loaded lyrics with their translations and footnotes', async () => {
  const fetchMock = renderLyrics({ [mockLyricsKey]: () => jsonResponse(mockSavedLyrics) })
  expect(await screen.findByLabelText(firstLine)).toHaveValue(
    mockSong.lyrics.stanzas[0].lines[0].ja,
  )

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  expect(await screen.findByText(LyricsLabel.SAVED)).toBeVisible()
  expect(sentBody(fetchMock)).toEqual({ lyrics: mockSong.lyrics, footnotes: mockSong.footnotes })
})

test('adds a stanza with a line and its translation', async () => {
  const fetchMock = renderLyrics({ [mockLyricsKey]: () => jsonResponse(mockSavedLyrics) })
  await screen.findByLabelText(firstLine)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.ADD_STANZA }))
  const name = `${LyricsLabel.STANZA} 2`
  await userEvent.type(screen.getByLabelText(`${name}, ${LyricsLabel.JAPANESE}`), mockSecondLine)
  await userEvent.type(
    screen.getByLabelText(`${name}, ${LyricsLabel.TRANSLATION}`),
    mockSecondTranslation,
  )
  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  await waitFor(() => expect(sentBody(fetchMock).lyrics.stanzas).toHaveLength(2))
  expect(sentBody(fetchMock).lyrics.stanzas[1]).toEqual({
    lines: [{ ja: mockSecondLine, romaji: '' }],
    translations: [{ span: 1, text: mockSecondTranslation }],
  })
})

test('removes a stanza', async () => {
  const fetchMock = renderLyrics({ [mockLyricsKey]: () => jsonResponse(mockSavedLyrics) })
  await screen.findByLabelText(firstLine)

  await userEvent.click(
    screen.getByRole('button', { name: `${LyricsLabel.REMOVE} ${LyricsLabel.STANZA} 1` }),
  )
  expect(screen.getByText(LyricsLabel.EMPTY_HINT)).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  await waitFor(() => expect(sentBody(fetchMock).lyrics.stanzas).toEqual([]))
})

test('keeps what was typed when saving fails', async () => {
  renderLyrics({
    [mockLyricsKey]: () => errorResponse(HttpStatusCode.UNPROCESSABLE_ENTITY, mockInvalidMessage),
  })
  await userEvent.type(await screen.findByLabelText(firstLine), mockSecondLine)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  expect(await screen.findByText(mockInvalidMessage)).toBeVisible()
  expect(screen.getByLabelText(firstLine)).toHaveValue(
    `${mockSong.lyrics.stanzas[0].lines[0].ja}${mockSecondLine}`,
  )
})

test('explains when the lyrics cannot be loaded', async () => {
  renderLyrics({
    [mockSongKey]: () => errorResponse(404, mockNotFoundMessage),
  })

  expect(await screen.findByText(mockNotFoundMessage)).toBeVisible()
  expect(screen.queryByRole('button', { name: LyricsLabel.SAVE })).not.toBeInTheDocument()
})

test('pairs the typed lines of both columns in order', async () => {
  const fetchMock = renderLyrics({ [mockLyricsKey]: () => jsonResponse(mockSavedLyrics) })
  await userEvent.type(await screen.findByLabelText(firstLine), `{Enter}${mockSecondLine}{Enter}`)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  await waitFor(() => expect(sentBody(fetchMock).lyrics.stanzas[0].lines).toHaveLength(2))
  expect(sentBody(fetchMock).lyrics.stanzas[0].lines[1]).toEqual({ ja: mockSecondLine, romaji: '' })
})

test('previews the unsaved lyrics with furigana and footnotes', async () => {
  renderLyrics({})
  await userEvent.type(await screen.findByLabelText(firstLine), `{Enter}${mockSecondLine}`)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.PREVIEW }))

  const preview = within(screen.getByRole('region', { name: LyricsLabel.PREVIEW }))
  expect(preview.getByText(mockSecondLine)).toBeVisible()
  expect(preview.getByText('よる').tagName).toBe('RT')
  expect(preview.getByText(mockSong.footnotes[0].text)).toBeVisible()
  expect(screen.getByLabelText(firstLine)).not.toBeVisible()
})

test('lets one translation cover the following line with a caret', async () => {
  const fetchMock = renderLyrics({ [mockLyricsKey]: () => jsonResponse(mockSavedLyrics) })
  await userEvent.type(await screen.findByLabelText(firstLine), `{Enter}${mockSecondLine}`)
  await userEvent.type(screen.getByLabelText(firstTranslation), '{Enter}^')

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  await waitFor(() =>
    expect(sentBody(fetchMock).lyrics.stanzas[0].translations).toEqual([
      { span: 2, text: mockSong.lyrics.stanzas[0].translations[0].text },
    ]),
  )
})

test('shows a stored translation that covers two lines with a caret', async () => {
  renderLyrics({ [mockSongKey]: () => jsonResponse(mockMergedSong) })

  expect(await screen.findByLabelText(firstTranslation)).toHaveValue(
    `${mockMergedSong.lyrics.stanzas[0].translations[0].text}\n^`,
  )
})

test('shows each validation error where it belongs and focuses the first one', async () => {
  renderLyrics({
    [mockLyricsKey]: () =>
      jsonResponse(
        {
          error: {
            code: ApiErrorCode.VALIDATION_FAILED,
            message: mockInvalidMessage,
            details: { lyrics: mockIssues },
          },
        },
        HttpStatusCode.UNPROCESSABLE_ENTITY,
      ),
  })
  await screen.findByLabelText(firstLine)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  expect(await screen.findByText(LyricsLabel.MISMATCH)).toBeVisible()
  expect(screen.getByLabelText(firstLine)).toHaveAccessibleDescription(
    `${LyricsLabel.LINE} 1: ${mockIssues[0].message}.`,
  )
  expect(screen.getByText(mockIssues[2].message)).toBeVisible()
  expect(screen.getByLabelText(firstLine)).toHaveFocus()
})

test('saves lines that are not translated yet with empty translations', async () => {
  const fetchMock = renderLyrics({ [mockLyricsKey]: () => jsonResponse(mockSavedLyrics) })
  await userEvent.type(await screen.findByLabelText(firstLine), `{Enter}${mockSecondLine}`)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  await waitFor(() =>
    expect(sentBody(fetchMock).lyrics.stanzas[0].translations).toEqual([
      ...mockSong.lyrics.stanzas[0].translations,
      { span: 1, text: '' },
    ]),
  )
})

test('adds, fills and removes footnotes', async () => {
  const fetchMock = renderLyrics({ [mockLyricsKey]: () => jsonResponse(mockSavedLyrics) })
  await screen.findByLabelText(firstLine)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.ADD_FOOTNOTE }))
  await userEvent.type(screen.getByLabelText(`${LyricsLabel.FOOTNOTES} 2`), mockSecondTranslation)
  await userEvent.click(
    screen.getByRole('button', { name: `${LyricsLabel.REMOVE} ${LyricsLabel.FOOTNOTES} 1` }),
  )
  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  await waitFor(() =>
    expect(sentBody(fetchMock).footnotes).toEqual([{ id: 2, text: mockSecondTranslation }]),
  )
})

test('shows the warnings of a saved lyrics until the footnotes change', async () => {
  renderLyrics({
    [mockLyricsKey]: () => jsonResponse({ ...mockSavedLyrics, warnings: [mockWarning] }),
  })
  await screen.findByLabelText(firstLine)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  expect(await screen.findByText(mockWarning.message)).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.ADD_FOOTNOTE }))
  expect(screen.queryByText(mockWarning.message)).not.toBeInTheDocument()
})

test('shows where the page is and links back to the list and the song', async () => {
  renderLyrics({})
  await screen.findByLabelText(firstLine)

  const breadcrumb = within(screen.getByRole('navigation', { name: NavigationLabel.BREADCRUMB }))

  expect(breadcrumb.getByRole('link', { name: SongLabel.TITLE })).toHaveAttribute('href', '/songs')
  expect(breadcrumb.getByRole('link', { name: mockSong.title_ja })).toHaveAttribute(
    'href',
    '/songs/2/edit',
  )
  expect(breadcrumb.getByText(LyricsLabel.TITLE)).toHaveAttribute('aria-current', 'page')
})

test('leaves an empty stanza out of what is saved', async () => {
  const fetchMock = renderLyrics({ [mockLyricsKey]: () => jsonResponse(mockSavedLyrics) })
  await screen.findByLabelText(firstLine)

  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.ADD_STANZA }))
  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))

  await waitFor(() => expect(sentBody(fetchMock).lyrics).toEqual(mockSong.lyrics))
})

test('does not save when Enter is pressed in a footnote', async () => {
  const fetchMock = renderLyrics({})
  await screen.findByLabelText(firstLine)

  await userEvent.type(screen.getByLabelText(`${LyricsLabel.FOOTNOTES} 1`), '{Enter}')

  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'PUT')).toBe(false)
})

test('does not reuse the number of a removed footnote', async () => {
  renderLyrics({})
  await screen.findByLabelText(firstLine)

  await userEvent.click(
    screen.getByRole('button', { name: `${LyricsLabel.REMOVE} ${LyricsLabel.FOOTNOTES} 1` }),
  )
  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.ADD_FOOTNOTE }))

  expect(screen.getByLabelText(`${LyricsLabel.FOOTNOTES} 2`)).toBeInTheDocument()
})

test('drops an old save error once a stanza changes', async () => {
  renderLyrics({
    [mockLyricsKey]: () =>
      jsonResponse(
        {
          error: {
            code: ApiErrorCode.VALIDATION_FAILED,
            message: mockInvalidMessage,
            details: { lyrics: mockIssues },
          },
        },
        HttpStatusCode.UNPROCESSABLE_ENTITY,
      ),
  })
  await screen.findByLabelText(firstLine)
  await userEvent.click(screen.getByRole('button', { name: LyricsLabel.SAVE }))
  expect(await screen.findByText(mockIssues[2].message)).toBeVisible()

  await userEvent.type(screen.getByLabelText(firstLine), mockSecondLine)

  expect(screen.queryByText(mockIssues[2].message)).not.toBeInTheDocument()
})
