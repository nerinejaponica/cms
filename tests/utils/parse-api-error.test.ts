import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { Message } from '@/common/constants/message'
import { ApiError } from '@/common/models/api-error'
import { parseApiError } from '@/utils/parse-api-error'
import {
  mockBadGatewayStatusText,
  mockHtmlBody,
  mockMalformedErrorBody,
  mockUnauthorizedCode,
  mockUnauthorizedMessage,
  mockValidationCode,
  mockValidationDetails,
  mockValidationMessage,
} from '@tests/utils/__fixtures__'

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status })
}

test('parses the API error envelope into an ApiError', async () => {
  const body = {
    error: {
      code: mockValidationCode,
      message: mockValidationMessage,
      details: mockValidationDetails,
    },
  }

  const error = await parseApiError(jsonResponse(body, HttpStatusCode.UNPROCESSABLE_ENTITY))

  expect(error).toBeInstanceOf(ApiError)
  expect(error).toMatchObject({
    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
    code: mockValidationCode,
    message: mockValidationMessage,
    details: mockValidationDetails,
  })
})

test('leaves details undefined when the API sends none', async () => {
  const body = { error: { code: mockUnauthorizedCode, message: mockUnauthorizedMessage } }

  const error = await parseApiError(jsonResponse(body, HttpStatusCode.UNAUTHORIZED))

  expect(error.details).toBeUndefined()
})

test('shows the connection message when a gateway sends a non JSON body', async () => {
  const response = new Response(mockHtmlBody, {
    status: HttpStatusCode.BAD_GATEWAY,
    statusText: mockBadGatewayStatusText,
  })

  const error = await parseApiError(response)

  expect(error).toMatchObject({
    status: HttpStatusCode.BAD_GATEWAY,
    code: ApiErrorCode.UNKNOWN_ERROR,
    message: Message.FETCH_FAILED,
  })
})

test('shows the connection message when a server error envelope is malformed', async () => {
  const error = await parseApiError(
    jsonResponse(mockMalformedErrorBody, HttpStatusCode.INTERNAL_SERVER_ERROR),
  )

  expect(error).toMatchObject({
    status: HttpStatusCode.INTERNAL_SERVER_ERROR,
    code: ApiErrorCode.UNKNOWN_ERROR,
    message: Message.FETCH_FAILED,
  })
})

test('shows the unknown error message for a client error without an envelope', async () => {
  const error = await parseApiError(
    new Response(mockHtmlBody, { status: HttpStatusCode.UNAUTHORIZED }),
  )

  expect(error.message).toBe(Message.UNKNOWN_ERROR)
})
