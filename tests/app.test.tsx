import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { AccountLabel } from '@/common/constants/label/account'
import { ForgotPasswordLabel } from '@/common/constants/label/forgot-password'
import { HomeLabel } from '@/common/constants/label/home'
import { LoginLabel } from '@/common/constants/label/login'
import { SessionLabel } from '@/common/constants/label/session'
import { ResetPasswordLabel } from '@/common/constants/label/reset-password'
import { NavigationLabel } from '@/common/constants/label/navigation'
import { SongLabel } from '@/common/constants/label/songs'
import { LiteratureLabel } from '@/common/constants/label/literature'
import { PostLabel } from '@/common/constants/label/posts'
import { TaxonomyLabel } from '@/common/constants/label/taxonomy'
import { SettingsLabel } from '@/common/constants/label/settings'
import { Message } from '@/common/constants/message'
import { ToastLabel } from '@/common/constants/label/toast'
import App from '@/app'
import {
  mockEmail,
  mockForgotKey,
  mockHomePath,
  mockInvalidCredentialsMessage,
  mockLoginKey,
  mockLoginPath,
  mockLoginRequestMessage,
  mockLogoutKey,
  mockMailDisabledMessage,
  mockMeKey,
  mockNotLoggedInMessage,
  mockPassword,
  mockRequiredMessage,
  mockResetPathWithoutToken,
  mockResetPath,
  mockResetKey,
  mockOtherPassword,
  mockNewPassword,
  mockSession,
  mockSettingsPath,
  mockTaxonomyPath,
  mockPostPath,
  mockLiteraturePath,
  mockSongPath,
  mockSongsKey,
  mockEmptySongPage,
  mockTooManyMessage,
  mockUnknownPath,
} from '@tests/__fixtures__'

type Handler = () => Response

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

function errorResponse(
  status: number,
  code: string,
  message: string,
  details?: Record<string, string>,
) {
  return jsonResponse({ error: { code, message, details } }, status)
}

function notFound() {
  return new Response(null, { status: 404 })
}

function mockApi(routes: Record<string, Handler>) {
  const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
    const handler = routes[`${init?.method ?? 'GET'} ${String(input)}`] ?? notFound
    return handler()
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function notLoggedIn() {
  return errorResponse(
    HttpStatusCode.UNAUTHORIZED,
    ApiErrorCode.UNAUTHORIZED,
    mockNotLoggedInMessage,
  )
}

function renderApp(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

async function submitLogin(email: string, password: string) {
  if (email !== '') await userEvent.type(screen.getByLabelText(LoginLabel.EMAIL), email)
  if (password !== '') await userEvent.type(screen.getByLabelText(LoginLabel.PASSWORD), password)
  await userEvent.click(screen.getByRole('button', { name: LoginLabel.SUBMIT }))
}

test('shows the session check first, then redirects a guest to the login form', async () => {
  mockApi({ [mockMeKey]: notLoggedIn })

  renderApp(mockHomePath)

  expect(screen.getByRole('status')).toHaveTextContent(Message.SESSION_CHECKING)
  expect(await screen.findByRole('heading', { name: LoginLabel.TITLE })).toBeInTheDocument()
})

test('keeps the admin away from the login form while the server is unreachable', async () => {
  const responses = [
    errorResponse(
      HttpStatusCode.INTERNAL_SERVER_ERROR,
      ApiErrorCode.UNKNOWN_ERROR,
      Message.FETCH_FAILED,
    ),
    jsonResponse(mockSession),
  ]
  mockApi({ [mockMeKey]: () => responses.shift() as Response })

  renderApp(mockHomePath)
  expect(await screen.findByRole('alert')).toHaveTextContent(Message.FETCH_FAILED)
  expect(screen.queryByRole('heading', { name: LoginLabel.TITLE })).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: SessionLabel.RETRY }))

  expect(await screen.findByRole('heading', { name: HomeLabel.TITLE })).toBeInTheDocument()
})

test('redirects an unknown path to the login form for a guest', async () => {
  mockApi({ [mockMeKey]: notLoggedIn })

  renderApp(mockUnknownPath)

  expect(await screen.findByRole('heading', { name: LoginLabel.TITLE })).toBeInTheDocument()
})

test('sends an already logged in admin from the login page to home', async () => {
  mockApi({ [mockMeKey]: () => jsonResponse(mockSession) })

  renderApp(mockLoginPath)

  expect(await screen.findByRole('heading', { name: HomeLabel.TITLE })).toBeInTheDocument()
})

test('logs in with valid credentials and lands on home', async () => {
  const fetchMock = mockApi({
    [mockMeKey]: notLoggedIn,
    [mockLoginKey]: () => jsonResponse(mockSession),
  })

  renderApp(mockLoginPath)
  await screen.findByRole('heading', { name: LoginLabel.TITLE })
  await submitLogin(mockEmail, mockPassword)

  expect(await screen.findByRole('heading', { name: HomeLabel.TITLE })).toBeInTheDocument()
  const loginCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
  expect(JSON.parse(String(loginCall?.[1]?.body))).toEqual({
    email: mockEmail,
    password: mockPassword,
  })
})

test('shows the invalid credentials message and stays on the form', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockLoginKey]: () =>
      errorResponse(
        HttpStatusCode.UNAUTHORIZED,
        ApiErrorCode.INVALID_CREDENTIALS,
        mockInvalidCredentialsMessage,
      ),
  })

  renderApp(mockLoginPath)
  await screen.findByRole('heading', { name: LoginLabel.TITLE })
  await submitLogin(mockEmail, mockPassword)

  expect(await screen.findByRole('alert')).toHaveTextContent(mockInvalidCredentialsMessage)
  expect(screen.getByRole('button', { name: LoginLabel.SUBMIT })).toBeEnabled()
})

test('shows the too many attempts message', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockLoginKey]: () => errorResponse(429, ApiErrorCode.TOO_MANY_ATTEMPTS, mockTooManyMessage),
  })

  renderApp(mockLoginPath)
  await screen.findByRole('heading', { name: LoginLabel.TITLE })
  await submitLogin(mockEmail, mockPassword)

  expect(await screen.findByRole('alert')).toHaveTextContent(mockTooManyMessage)
})

test('clears the form message when the admin types in the email field', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockLoginKey]: () => errorResponse(429, ApiErrorCode.TOO_MANY_ATTEMPTS, mockTooManyMessage),
  })

  renderApp(mockLoginPath)
  await screen.findByRole('heading', { name: LoginLabel.TITLE })
  await submitLogin(mockEmail, mockPassword)
  await screen.findByRole('alert')

  await userEvent.type(screen.getByLabelText(LoginLabel.EMAIL), 'a')

  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('clears the form message when the admin types in the password field', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockLoginKey]: () => errorResponse(429, ApiErrorCode.TOO_MANY_ATTEMPTS, mockTooManyMessage),
  })

  renderApp(mockLoginPath)
  await screen.findByRole('heading', { name: LoginLabel.TITLE })
  await submitLogin(mockEmail, mockPassword)
  await screen.findByRole('alert')

  await userEvent.type(screen.getByLabelText(LoginLabel.PASSWORD), 'a')

  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('shows validation errors under the matching fields and clears them on typing', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockLoginKey]: () =>
      errorResponse(
        HttpStatusCode.UNPROCESSABLE_ENTITY,
        ApiErrorCode.VALIDATION_FAILED,
        mockLoginRequestMessage,
        { email: mockRequiredMessage, password: mockRequiredMessage },
      ),
  })

  renderApp(mockLoginPath)
  await screen.findByRole('heading', { name: LoginLabel.TITLE })
  await submitLogin('', '')

  expect(await screen.findByLabelText(LoginLabel.EMAIL)).toHaveAccessibleDescription(
    mockRequiredMessage,
  )
  expect(screen.getByLabelText(LoginLabel.PASSWORD)).toHaveAccessibleDescription(
    mockRequiredMessage,
  )

  await userEvent.type(screen.getByLabelText(LoginLabel.EMAIL), 'a')

  expect(screen.getByLabelText(LoginLabel.EMAIL)).toHaveAttribute('aria-invalid', 'false')
  expect(screen.getByLabelText(LoginLabel.PASSWORD)).toHaveAttribute('aria-invalid', 'true')
})

test('shows the connection message when the server is unreachable', async () => {
  const fetchMock = mockApi({ [mockMeKey]: notLoggedIn })
  renderApp(mockLoginPath)
  await screen.findByRole('heading', { name: LoginLabel.TITLE })
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

  await submitLogin(mockEmail, mockPassword)

  expect(await screen.findByRole('alert')).toHaveTextContent(Message.FETCH_FAILED)
})

test('logs out and returns to the login form', async () => {
  mockApi({
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockLogoutKey]: () => new Response(null, { status: HttpStatusCode.NO_CONTENT }),
  })

  renderApp(mockHomePath)
  await userEvent.click(await screen.findByRole('button', { name: AccountLabel.LOGOUT }))

  expect(await screen.findByRole('heading', { name: LoginLabel.TITLE })).toBeInTheDocument()
})

test('stays on home and shows the error when logout fails', async () => {
  mockApi({
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockLogoutKey]: () =>
      errorResponse(
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ApiErrorCode.UNKNOWN_ERROR,
        Message.UNKNOWN_ERROR,
      ),
  })

  renderApp(mockHomePath)
  await userEvent.click(await screen.findByRole('button', { name: AccountLabel.LOGOUT }))

  expect(await screen.findByRole('alert')).toHaveTextContent(Message.UNKNOWN_ERROR)
  expect(screen.getByRole('heading', { name: HomeLabel.TITLE })).toBeInTheDocument()
})

test('shows the empty songs page to a logged in admin', async () => {
  mockApi({
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockSongsKey]: () => jsonResponse(mockEmptySongPage),
  })

  renderApp(mockSongPath)

  expect(await screen.findByRole('heading', { name: SongLabel.TITLE })).toBeInTheDocument()
  await waitFor(() => expect(screen.getByText(SongLabel.EMPTY)).toBeVisible())
})

test('shows the empty literature page to a logged in admin', async () => {
  mockApi({ [mockMeKey]: () => jsonResponse(mockSession) })

  renderApp(mockLiteraturePath)

  expect(await screen.findByRole('heading', { name: LiteratureLabel.TITLE })).toBeInTheDocument()
})

test('shows the empty posts page to a logged in admin', async () => {
  mockApi({ [mockMeKey]: () => jsonResponse(mockSession) })

  renderApp(mockPostPath)

  expect(await screen.findByRole('heading', { name: PostLabel.TITLE })).toBeInTheDocument()
})

test('shows the empty taxonomy page to a logged in admin', async () => {
  mockApi({ [mockMeKey]: () => jsonResponse(mockSession) })

  renderApp(mockTaxonomyPath)

  expect(await screen.findByRole('heading', { name: TaxonomyLabel.TITLE })).toBeInTheDocument()
})

test('shows the empty settings page to a logged in admin', async () => {
  mockApi({ [mockMeKey]: () => jsonResponse(mockSession) })

  renderApp(mockSettingsPath)

  expect(await screen.findByRole('heading', { name: SettingsLabel.TITLE })).toBeInTheDocument()
})

test('moves between modules from the menu and marks the active item', async () => {
  mockApi({ [mockMeKey]: () => jsonResponse(mockSession) })
  renderApp(mockHomePath)

  await userEvent.click(await screen.findByRole('link', { name: SongLabel.TITLE }))

  expect(screen.getByRole('heading', { name: SongLabel.TITLE })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: SongLabel.TITLE })).toHaveAttribute(
    'aria-current',
    'page',
  )
  expect(screen.getByRole('link', { name: NavigationLabel.HOME })).not.toHaveAttribute(
    'aria-current',
  )
})

test('logs out from a module page', async () => {
  mockApi({
    [mockMeKey]: () => jsonResponse(mockSession),
    [mockLogoutKey]: () => new Response(null, { status: HttpStatusCode.NO_CONTENT }),
  })

  renderApp(mockSongPath)
  await userEvent.click(await screen.findByRole('button', { name: AccountLabel.LOGOUT }))

  expect(await screen.findByRole('heading', { name: LoginLabel.TITLE })).toBeInTheDocument()
})

test('opens the menu and closes it after choosing a module', async () => {
  mockApi({ [mockMeKey]: () => jsonResponse(mockSession) })
  renderApp(mockHomePath)
  const menuButton = await screen.findByRole('button', { name: NavigationLabel.OPEN_MENU })

  await userEvent.click(menuButton)
  expect(menuButton).toHaveAttribute('aria-expanded', 'true')
  await userEvent.click(screen.getByRole('link', { name: SongLabel.TITLE }))

  expect(menuButton).toHaveAttribute('aria-expanded', 'false')
})

test('closes the menu with the escape key and returns focus to the menu button', async () => {
  mockApi({ [mockMeKey]: () => jsonResponse(mockSession) })
  renderApp(mockHomePath)
  const menuButton = await screen.findByRole('button', { name: NavigationLabel.OPEN_MENU })

  await userEvent.click(menuButton)
  expect(screen.getByRole('button', { name: NavigationLabel.CLOSE_MENU })).toHaveFocus()
  await userEvent.keyboard('{Escape}')

  expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  expect(menuButton).toHaveFocus()
})

async function openForgotPassword() {
  renderApp(mockLoginPath)
  await userEvent.click(await screen.findByRole('link', { name: LoginLabel.FORGOT_PASSWORD }))
}

async function submitForgotPassword(email: string) {
  await userEvent.type(screen.getByLabelText(ForgotPasswordLabel.EMAIL), email)
  await userEvent.click(screen.getByRole('button', { name: ForgotPasswordLabel.SUBMIT }))
}

test('sends a reset link and shows the neutral confirmation', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockForgotKey]: () => new Response(null, { status: HttpStatusCode.NO_CONTENT }),
  })

  await openForgotPassword()
  await submitForgotPassword(mockEmail)

  expect(await screen.findByRole('status')).toHaveTextContent(ForgotPasswordLabel.SENT)
  expect(screen.queryByRole('button', { name: ForgotPasswordLabel.SUBMIT })).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: ForgotPasswordLabel.TITLE })).not.toBeInTheDocument()
})

test('shows the server message when email sending is disabled', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockForgotKey]: () => errorResponse(503, ApiErrorCode.MAIL_DISABLED, mockMailDisabledMessage),
  })

  await openForgotPassword()
  await submitForgotPassword(mockEmail)

  expect(await screen.findByRole('alert')).toHaveTextContent(mockMailDisabledMessage)
})

test('shows the email validation error on the forgot password form', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockForgotKey]: () =>
      errorResponse(
        HttpStatusCode.UNPROCESSABLE_ENTITY,
        ApiErrorCode.VALIDATION_FAILED,
        mockLoginRequestMessage,
        { email: mockRequiredMessage },
      ),
  })

  await openForgotPassword()
  await userEvent.click(screen.getByRole('button', { name: ForgotPasswordLabel.SUBMIT }))

  expect(await screen.findByLabelText(ForgotPasswordLabel.EMAIL)).toHaveAccessibleDescription(
    mockRequiredMessage,
  )
})

test('closes the error toast with its close button', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockLoginKey]: () => errorResponse(429, ApiErrorCode.TOO_MANY_ATTEMPTS, mockTooManyMessage),
  })

  renderApp(mockLoginPath)
  await screen.findByRole('heading', { name: LoginLabel.TITLE })
  await submitLogin(mockEmail, mockPassword)
  await screen.findByRole('alert')
  await userEvent.click(screen.getByRole('button', { name: ToastLabel.CLOSE }))

  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

async function submitNewPassword(password: string, confirmation: string) {
  await userEvent.type(await screen.findByLabelText(ResetPasswordLabel.PASSWORD), password)
  await userEvent.type(screen.getByLabelText(ResetPasswordLabel.CONFIRMATION), confirmation)
  await userEvent.click(screen.getByRole('button', { name: ResetPasswordLabel.SUBMIT }))
}

test('saves the new password and returns to login with a notice', async () => {
  const fetchMock = mockApi({
    [mockMeKey]: notLoggedIn,
    [mockResetKey]: () => new Response(null, { status: HttpStatusCode.NO_CONTENT }),
  })

  renderApp(mockResetPath)
  await submitNewPassword(mockNewPassword, mockNewPassword)

  expect(await screen.findByRole('status')).toHaveTextContent(LoginLabel.PASSWORD_RESET)
  const notice = screen.getByRole('status')
  const resetCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
  expect(JSON.parse(String(resetCall?.[1]?.body))).toEqual({
    token: 'reset-token',
    password: mockNewPassword,
  })

  await userEvent.click(screen.getByRole('button', { name: ToastLabel.CLOSE }))
  expect(notice).not.toBeVisible()
})

test('does not send the request when the confirmation differs', async () => {
  const fetchMock = mockApi({ [mockMeKey]: notLoggedIn })

  renderApp(mockResetPath)
  await submitNewPassword(mockNewPassword, mockOtherPassword)

  expect(screen.getByLabelText(ResetPasswordLabel.CONFIRMATION)).toHaveAccessibleDescription(
    Message.PASSWORD_MISMATCH,
  )
  expect(fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(0)
})

test('offers a new link when the reset link is no longer valid', async () => {
  mockApi({
    [mockMeKey]: notLoggedIn,
    [mockResetKey]: () =>
      errorResponse(400, ApiErrorCode.INVALID_RESET_LINK, Message.RESET_LINK_INVALID),
  })

  renderApp(mockResetPath)
  await submitNewPassword(mockNewPassword, mockNewPassword)

  expect(await screen.findByRole('alert')).toHaveTextContent(Message.RESET_LINK_INVALID)
  expect(screen.getByRole('link', { name: ResetPasswordLabel.REQUEST_LINK })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: ResetPasswordLabel.SUBMIT })).not.toBeInTheDocument()
})

test('treats a reset page without a token as an invalid link', async () => {
  mockApi({ [mockMeKey]: notLoggedIn })

  renderApp(mockResetPathWithoutToken)

  expect(await screen.findByRole('alert')).toHaveTextContent(Message.RESET_LINK_INVALID)
  expect(screen.getByRole('link', { name: ResetPasswordLabel.REQUEST_LINK })).toBeInTheDocument()
})
