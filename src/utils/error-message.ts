import { Message } from '@/common/constants/message'
import { ApiError } from '@/common/models/api-error'

export function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message

  return Message.UNKNOWN_ERROR
}
