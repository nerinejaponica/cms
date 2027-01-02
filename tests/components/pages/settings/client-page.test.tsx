import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { SettingsLabel } from '@/common/constants/label/settings'
import App from '@/app'
import {
  mockEmptySettings,
  mockInvalidMessage,
  mockMeKey,
  mockNewTagline,
  mockRequiredMessage,
  mockSaveKey,
  mockServerMessage,
  mockSession,
  mockSettings,
  mockSettingsKey,
  mockSettingsPath,
} from '@tests/components/pages/settings/__fixtures__'

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

function renderSettings(extra: Record<string, () => Response> = {}) {
  const routes: Record<string, () => Response> = {
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockSettingsKey]: () => jsonResponse(mockSettings),
    ...extra,
  }
  const fetchMock = vi.fn<typeof fetch>(async (input, init) =>
    routes[`${init?.method ?? 'GET'} ${String(input)}`](),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(
    <MemoryRouter initialEntries={[mockSettingsPath]}>
      <App />
    </MemoryRouter>,
  )
  return fetchMock
}

test('fills the form with the saved texts', async () => {
  renderSettings()

  expect(await screen.findByDisplayValue(mockSettings.data.tagline)).toBeVisible()
  expect(screen.getByLabelText(SettingsLabel.REPOST_NOTICE)).toHaveValue(
    mockSettings.data.repost_notice,
  )
})

test('starts empty when nothing is saved yet', async () => {
  renderSettings({ [mockSettingsKey]: () => jsonResponse(mockEmptySettings) })

  await waitFor(() => expect(screen.getByLabelText(SettingsLabel.TAGLINE)).toBeVisible())
  expect(screen.getByLabelText(SettingsLabel.TAGLINE)).toHaveValue('')
})

test('saves both texts and says so', async () => {
  const fetchMock = renderSettings({
    [mockSaveKey]: () => jsonResponse({ data: { ...mockSettings.data, tagline: mockNewTagline } }),
  })
  const tagline = await screen.findByDisplayValue(mockSettings.data.tagline)

  await userEvent.clear(tagline)
  await userEvent.type(tagline, mockNewTagline)
  await userEvent.click(screen.getByRole('button', { name: SettingsLabel.SAVE }))

  expect(await screen.findByText(SettingsLabel.SAVED)).toBeVisible()
  const body = fetchMock.mock.calls.find(([, init]) => init?.method === 'PUT')?.[1]?.body
  expect(JSON.parse(String(body))).toEqual({
    settings: { ...mockSettings.data, tagline: mockNewTagline },
  })
})

test('shows a rejected text under its field and focuses it', async () => {
  renderSettings({
    [mockSaveKey]: () =>
      jsonResponse(
        {
          error: {
            code: ApiErrorCode.VALIDATION_FAILED,
            message: mockInvalidMessage,
            details: { 'settings.tagline': mockRequiredMessage },
          },
        },
        HttpStatusCode.UNPROCESSABLE_ENTITY,
      ),
  })
  const tagline = await screen.findByDisplayValue(mockSettings.data.tagline)

  await userEvent.clear(tagline)
  await userEvent.click(screen.getByRole('button', { name: SettingsLabel.SAVE }))

  await waitFor(() => expect(tagline).toHaveAccessibleDescription(mockRequiredMessage))
  expect(tagline).toHaveFocus()
})

test('hides the form when the settings cannot be loaded', async () => {
  renderSettings({
    [mockSettingsKey]: () =>
      jsonResponse(
        { error: { code: ApiErrorCode.UNKNOWN_ERROR, message: mockServerMessage } },
        HttpStatusCode.INTERNAL_SERVER_ERROR,
      ),
  })

  expect(await screen.findByText(mockServerMessage)).toBeVisible()
  expect(screen.getByLabelText(SettingsLabel.TAGLINE)).not.toBeVisible()
})
