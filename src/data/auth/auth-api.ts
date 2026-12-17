import { ApiPath } from '@/common/constants/api-path'
import type { LoginRequest, Session } from '@/common/models/admin'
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
