import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { Message } from '@/common/constants/message'
import { ApiError } from '@/common/models/api-error'
import { toErrorMessage } from '@/utils/error-message'

test('returns the message of an API error', () => {
  const error = new ApiError(
    HttpStatusCode.UNAUTHORIZED,
    ApiErrorCode.UNAUTHORIZED,
    'Silakan login',
  )

  expect(toErrorMessage(error)).toBe('Silakan login')
})

test('falls back to the unknown error message for anything else', () => {
  expect(toErrorMessage(new Error('boom'))).toBe(Message.UNKNOWN_ERROR)
  expect(toErrorMessage('boom')).toBe(Message.UNKNOWN_ERROR)
})
