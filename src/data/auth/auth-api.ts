import { ApiPath } from '@/common/constants/api-path'
import type {
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
  Session,
} from '@/common/models/admin'
import { apiClient } from '@/utils/api-client'

export function login(request: LoginRequest, signal?: AbortSignal) {
  return apiClient.post<Session>(ApiPath.AUTH_LOGIN, request, signal)
}

export function logout(signal?: AbortSignal) {
  return apiClient.post<void>(ApiPath.AUTH_LOGOUT, undefined, signal)
}

export function getSession(signal?: AbortSignal) {
  return apiClient.get<Session>(ApiPath.AUTH_ME, signal)
}

export function forgotPassword(request: ForgotPasswordRequest, signal?: AbortSignal) {
  return apiClient.post<void>(ApiPath.AUTH_FORGOT_PASSWORD, request, signal)
}

export function resetPassword(request: ResetPasswordRequest, signal?: AbortSignal) {
  return apiClient.post<void>(ApiPath.AUTH_RESET_PASSWORD, request, signal)
}
