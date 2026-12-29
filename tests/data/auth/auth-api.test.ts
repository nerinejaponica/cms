import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { ApiError } from '@/common/models/api-error'
import { forgotPassword, getSession, login, logout, resetPassword } from '@/data/auth/auth-api'
import {
  mockForgotPasswordRequest,
  mockForgotPasswordRequestBody,
  mockForgotPasswordUrl,
  mockInvalidCredentialsMessage,
  mockInvalidResetLinkMessage,
  mockResetPasswordRequest,
  mockResetPasswordRequestBody,
  mockResetPasswordUrl,
  mockLoginRequest,
  mockLoginRequestBody,
  mockLoginUrl,
  mockLogoutUrl,
  mockMeUrl,
  mockNotLoggedInMessage,
  mockSession,
} from '@tests/data/auth/__fixtures__'

function mockFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

function errorResponse(status: number, code: string, message: string) {
  return jsonResponse({ error: { code, message } }, status)
}

test('login posts the credentials and returns the session', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSession))

  await expect(login(mockLoginRequest)).resolves.toEqual(mockSession)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockLoginUrl)
  expect(init?.method).toBe('POST')
  expect(init?.body).toBe(mockLoginRequestBody)
})

test('login rejects with the invalid credentials error', async () => {
  mockFetch(
    errorResponse(
      HttpStatusCode.UNAUTHORIZED,
      ApiErrorCode.INVALID_CREDENTIALS,
      mockInvalidCredentialsMessage,
    ),
  )

  const error = await login(mockLoginRequest).catch((caught: unknown) => caught)

  expect(error).toBeInstanceOf(ApiError)
  expect((error as ApiError).code).toBe(ApiErrorCode.INVALID_CREDENTIALS)
  expect((error as ApiError).message).toBe(mockInvalidCredentialsMessage)
})

test('logout posts without a body and resolves on 204', async () => {
  const fetchMock = mockFetch(new Response(null, { status: HttpStatusCode.NO_CONTENT }))

  await expect(logout()).resolves.toBeUndefined()

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockLogoutUrl)
  expect(init?.method).toBe('POST')
  expect(init?.body).toBeUndefined()
})

test('getSession returns the current admin', async () => {
  const fetchMock = mockFetch(jsonResponse(mockSession))

  await expect(getSession()).resolves.toEqual(mockSession)

  expect(fetchMock.mock.calls[0][0]).toBe(mockMeUrl)
})

test('getSession rejects with unauthorized when not logged in', async () => {
  mockFetch(
    errorResponse(HttpStatusCode.UNAUTHORIZED, ApiErrorCode.UNAUTHORIZED, mockNotLoggedInMessage),
  )

  const error = await getSession().catch((caught: unknown) => caught)

  expect(error).toBeInstanceOf(ApiError)
  expect((error as ApiError).status).toBe(HttpStatusCode.UNAUTHORIZED)
  expect((error as ApiError).code).toBe(ApiErrorCode.UNAUTHORIZED)
})

test('forgotPassword posts the email and resolves on 204', async () => {
  const fetchMock = mockFetch(new Response(null, { status: HttpStatusCode.NO_CONTENT }))

  await expect(forgotPassword(mockForgotPasswordRequest)).resolves.toBeUndefined()

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockForgotPasswordUrl)
  expect(init?.method).toBe('POST')
  expect(init?.body).toBe(mockForgotPasswordRequestBody)
})

test('resetPassword posts the token and password and resolves on 204', async () => {
  const fetchMock = mockFetch(new Response(null, { status: HttpStatusCode.NO_CONTENT }))

  await expect(resetPassword(mockResetPasswordRequest)).resolves.toBeUndefined()

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(mockResetPasswordUrl)
  expect(init?.method).toBe('POST')
  expect(init?.body).toBe(mockResetPasswordRequestBody)
})

test('resetPassword rejects with the invalid reset link error', async () => {
  mockFetch(
    errorResponse(
      HttpStatusCode.BAD_REQUEST,
      ApiErrorCode.INVALID_RESET_LINK,
      mockInvalidResetLinkMessage,
    ),
  )

  const error = await resetPassword(mockResetPasswordRequest).catch((caught: unknown) => caught)

  expect((error as ApiError).code).toBe(ApiErrorCode.INVALID_RESET_LINK)
  expect((error as ApiError).message).toBe(mockInvalidResetLinkMessage)
})
