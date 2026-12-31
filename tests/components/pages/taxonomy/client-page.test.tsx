import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import App from '@/app'
import {
  mockArtists,
  mockArtistsKey,
  mockEmptyList,
  mockMeKey,
  mockServerMessage,
  mockSession,
  mockSources,
  mockSourcesKey,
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
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (input) => routes[`GET ${String(input)}`]()),
  )
  render(
    <MemoryRouter initialEntries={[mockTaxonomyPath]}>
      <App />
    </MemoryRouter>,
  )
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

  expect(screen.getByText(mockSources.data[0].kind)).toBeVisible()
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
