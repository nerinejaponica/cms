import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import App from '@/app'
import {
  mockArtists,
  mockArtistDeleteKey,
  mockInUseMessage,
  mockArtistCreateKey,
  mockArtistsKey,
  mockEmptyList,
  mockMeKey,
  mockNewArtist,
  mockServerMessage,
  mockSession,
  mockSlugTakenMessage,
  mockSources,
  mockSourcesKey,
  mockSourceUpdateKey,
  mockTagsKey,
  mockTaxonomyPath,
} from '@tests/components/pages/taxonomy/__fixtures__'

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

function renderTaxonomy(extra: Record<string, () => Response> = {}) {
  const routes: Record<string, () => Response> = {
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockArtistsKey]: () => jsonResponse(mockArtists),
    [mockSourcesKey]: () => jsonResponse(mockSources),
    [mockTagsKey]: () => jsonResponse(mockEmptyList),
    ...extra,
  }
  const fetchMock = vi.fn<typeof fetch>(async (input, init) =>
    routes[`${init?.method ?? 'GET'} ${String(input)}`](),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(
    <MemoryRouter initialEntries={[mockTaxonomyPath]}>
      <App />
    </MemoryRouter>,
  )
  return fetchMock
}

test('lists the artists first', async () => {
  renderTaxonomy()

  expect(await screen.findByText(mockArtists.data[0].name_ja)).toBeVisible()
  expect(screen.getByText(mockArtists.data[0].name_romaji)).toBeVisible()
  expect(screen.getByText(mockArtists.data[0].slug)).toBeVisible()
})

test('switches to the sources and shows their kind', async () => {
  renderTaxonomy()
  await screen.findByText(mockArtists.data[0].name_ja)

  await userEvent.click(screen.getByRole('button', { name: TaxonomyLabel.SOURCES }))

  expect(screen.getByRole('cell', { name: mockSources.data[0].kind })).toBeVisible()
  expect(screen.queryByText(mockArtists.data[0].name_ja)).not.toBeInTheDocument()
})

test('says when a list is empty', async () => {
  renderTaxonomy()
  await screen.findByText(mockArtists.data[0].name_ja)

  await userEvent.click(screen.getByRole('button', { name: TaxonomyLabel.TAGS }))

  expect(screen.getByText(TaxonomyLabel.EMPTY)).toBeVisible()
})

test('explains when the lists cannot be loaded', async () => {
  renderTaxonomy({
    [mockArtistsKey]: () =>
      jsonResponse(
        { error: { code: ApiErrorCode.UNKNOWN_ERROR, message: mockServerMessage } },
        HttpStatusCode.INTERNAL_SERVER_ERROR,
      ),
  })

  expect(await screen.findByText(mockServerMessage)).toBeVisible()
})

test('adds an artist with a slug made from the romaji', async () => {
  const fetchMock = renderTaxonomy({
    [mockArtistCreateKey]: () => jsonResponse(mockNewArtist),
  })
  await screen.findByText(mockArtists.data[0].name_ja)

  await userEvent.click(screen.getByRole('button', { name: TaxonomyLabel.ADD_ARTIST }))
  await userEvent.type(screen.getByLabelText(TaxonomyLabel.NAME_JA), mockNewArtist.name_ja)
  await userEvent.type(screen.getByLabelText(TaxonomyLabel.NAME_ROMAJI), mockNewArtist.name_romaji)
  expect(screen.getByLabelText(TaxonomyLabel.SLUG)).toHaveValue(mockNewArtist.slug)
  await userEvent.click(screen.getByRole('button', { name: TaxonomyLabel.SAVE }))

  expect(await screen.findByText(TaxonomyLabel.SAVED)).toBeVisible()
  expect(screen.getByText(mockNewArtist.name_ja)).toBeVisible()
  const body = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')?.[1]?.body
  expect(JSON.parse(String(body))).toEqual({
    slug: mockNewArtist.slug,
    name_ja: mockNewArtist.name_ja,
    name_romaji: mockNewArtist.name_romaji,
  })
})

test('keeps the slug of an edited source and shows a taken slug under it', async () => {
  renderTaxonomy({
    [mockSourceUpdateKey]: () =>
      jsonResponse(
        { error: { code: ApiErrorCode.SLUG_TAKEN, message: mockSlugTakenMessage } },
        HttpStatusCode.CONFLICT,
      ),
  })
  await screen.findByText(mockArtists.data[0].name_ja)
  await userEvent.click(screen.getByRole('button', { name: TaxonomyLabel.SOURCES }))

  await userEvent.click(
    screen.getByRole('button', {
      name: `${TaxonomyLabel.EDIT} ${mockSources.data[0].name_ja}`,
      hidden: true,
    }),
  )
  await userEvent.type(screen.getByLabelText(TaxonomyLabel.NAME_ROMAJI), 'Ai')
  expect(screen.getByLabelText(TaxonomyLabel.SLUG)).toHaveValue(mockSources.data[0].slug)
  await userEvent.click(screen.getByRole('button', { name: TaxonomyLabel.SAVE }))

  await waitFor(() =>
    expect(screen.getByLabelText(TaxonomyLabel.SLUG)).toHaveAccessibleDescription(
      mockSlugTakenMessage,
    ),
  )
})

async function confirmArtistDelete() {
  await userEvent.click(
    await screen.findByRole('button', {
      name: `${TaxonomyLabel.DELETE} ${mockArtists.data[0].name_ja}`,
      hidden: true,
    }),
  )
  await userEvent.click(screen.getByRole('button', { name: TaxonomyLabel.DELETE }))
}

test('deletes an artist after confirmation', async () => {
  renderTaxonomy({
    [mockArtistDeleteKey]: () => new Response(null, { status: HttpStatusCode.NO_CONTENT }),
  })

  await confirmArtistDelete()

  expect(await screen.findByText(TaxonomyLabel.DELETED)).toBeVisible()
  expect(screen.queryByText(mockArtists.data[0].name_ja)).not.toBeInTheDocument()
})

test('keeps an artist that a song still uses and says why', async () => {
  renderTaxonomy({
    [mockArtistDeleteKey]: () =>
      jsonResponse(
        { error: { code: ApiErrorCode.TAXONOMY_IN_USE, message: mockInUseMessage } },
        HttpStatusCode.CONFLICT,
      ),
  })

  await confirmArtistDelete()

  expect(await screen.findByText(mockInUseMessage)).toBeVisible()
  expect(screen.getByRole('cell', { name: new RegExp(mockArtists.data[0].name_ja) })).toBeVisible()
})
