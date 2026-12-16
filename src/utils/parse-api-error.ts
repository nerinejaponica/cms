import { ApiErrorCode } from '@/common/constants/api-error-code'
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

  return new ApiError(
    response.status,
    ApiErrorCode.UNKNOWN_ERROR,
    response.statusText || `Request failed with status ${response.status}`,
  )
}
