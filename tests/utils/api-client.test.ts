import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { Message } from '@/common/constants/message'
import { ApiError } from '@/common/models/api-error'
import { apiClient } from '@/utils/api-client'
import {
  mockAbortedMessage,
  mockApiBasePath,
  mockFetchFailedMessage,
  mockHtmlBody,
  mockItemPath,
  mockJsonContentType,
  mockLoginBody,
  mockLoginPath,
  mockLoginRequestBody,
  mockMePath,
  mockOkBody,
  mockUnauthorizedCode,
  mockUnauthorizedMessage,
} from '@tests/utils/__fixtures__'

function mockFetch(response: Response | Error | DOMException) {
  const fetchMock = vi.fn<typeof fetch>()
  if (response instanceof Response) fetchMock.mockResolvedValue(response)
  if (!(response instanceof Response)) fetchMock.mockRejectedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function jsonResponse(body: unknown, status: number = HttpStatusCode.OK) {
  return new Response(JSON.stringify(body), { status })
}

test('prefixes the base URL, sends cookies and returns the JSON body', async () => {
  const fetchMock = mockFetch(jsonResponse(mockOkBody))

  await expect(apiClient.get(mockMePath)).resolves.toEqual(mockOkBody)

  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe(`${mockApiBasePath}${mockMePath}`)
  expect(init).toMatchObject({ method: 'GET', credentials: 'include' })
})

test('serializes the body and sets the JSON content type', async () => {
  const fetchMock = mockFetch(jsonResponse(mockOkBody))

  await apiClient.post(mockLoginPath, mockLoginBody)

  const [, init] = fetchMock.mock.calls[0]
  expect(init?.method).toBe('POST')
  expect(init?.body).toBe(mockLoginRequestBody)
  expect(init?.headers).toMatchObject({ 'Content-Type': mockJsonContentType })
})

test('returns undefined for 204 responses', async () => {
  mockFetch(new Response(null, { status: HttpStatusCode.NO_CONTENT }))

  await expect(apiClient.delete(mockItemPath)).resolves.toBeUndefined()
})

test('throws an ApiError built from the error envelope', async () => {
  const body = { error: { code: mockUnauthorizedCode, message: mockUnauthorizedMessage } }
  mockFetch(jsonResponse(body, HttpStatusCode.UNAUTHORIZED))

  const request = apiClient.get(mockMePath)

  await expect(request).rejects.toBeInstanceOf(ApiError)
  await expect(request).rejects.toMatchObject({
    status: HttpStatusCode.UNAUTHORIZED,
    code: mockUnauthorizedCode,
    message: mockUnauthorizedMessage,
  })
})

test('throws network_error when the server cannot be reached', async () => {
  mockFetch(new TypeError(mockFetchFailedMessage))

  await expect(apiClient.get(mockMePath)).rejects.toMatchObject({
    status: HttpStatusCode.NO_RESPONSE,
    code: ApiErrorCode.NETWORK_ERROR,
    message: Message.FETCH_FAILED,
  })
})

test('throws invalid_response when a successful body is not JSON', async () => {
  mockFetch(new Response(mockHtmlBody, { status: HttpStatusCode.OK }))

  await expect(apiClient.get(mockMePath)).rejects.toMatchObject({
    code: ApiErrorCode.INVALID_RESPONSE,
  })
})

test('rethrows aborted requests untouched', async () => {
  mockFetch(new DOMException(mockAbortedMessage, 'AbortError'))

  await expect(apiClient.get(mockMePath)).rejects.toMatchObject({ name: 'AbortError' })
})
