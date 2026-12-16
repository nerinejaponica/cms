import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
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

test('falls back to the status text when the body is not JSON', async () => {
  const response = new Response(mockHtmlBody, {
    status: HttpStatusCode.BAD_GATEWAY,
    statusText: mockBadGatewayStatusText,
  })

  const error = await parseApiError(response)

  expect(error).toMatchObject({
    status: HttpStatusCode.BAD_GATEWAY,
    code: ApiErrorCode.UNKNOWN_ERROR,
    message: mockBadGatewayStatusText,
  })
})

test('falls back to a status message when the envelope is malformed', async () => {
  const error = await parseApiError(
    jsonResponse(mockMalformedErrorBody, HttpStatusCode.INTERNAL_SERVER_ERROR),
  )

  expect(error).toMatchObject({
    status: HttpStatusCode.INTERNAL_SERVER_ERROR,
    code: ApiErrorCode.UNKNOWN_ERROR,
    message: `Request failed with status ${HttpStatusCode.INTERNAL_SERVER_ERROR}`,
  })
})
