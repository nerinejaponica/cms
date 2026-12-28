import { ApiErrorCode } from '@/common/constants/api-error-code'
import { HttpStatusCode } from '@/common/constants/http-status-code'
import { Message } from '@/common/constants/message'
import { ApiError } from '@/common/models/api-error'

export async function parseApiError(response: Response): Promise<ApiError> {
  let error: { code?: unknown; message?: unknown; details?: unknown } | undefined

  try {
    const body = await response.json()
    error = body?.error
  } catch {
    error = undefined
  }

  if (typeof error?.code === 'string' && typeof error.message === 'string') {
    return new ApiError(response.status, error.code, error.message, error.details)
  }

  let message = Message.UNKNOWN_ERROR
  if (response.status >= HttpStatusCode.INTERNAL_SERVER_ERROR) message = Message.FETCH_FAILED

  return new ApiError(response.status, ApiErrorCode.UNKNOWN_ERROR, message)
}
