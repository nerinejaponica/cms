export const mockSession = { admin: { id: 1, email: 'admin@example.com' } }
export const mockLoginRequest = { email: 'admin@example.com', password: 'secret-password' }
export const mockLoginRequestBody = '{"email":"admin@example.com","password":"secret-password"}'
export const mockLoginUrl = '/api/auth/login'
export const mockLogoutUrl = '/api/auth/logout'
export const mockMeUrl = '/api/auth/me'
export const mockInvalidCredentialsMessage = 'Email atau password salah.'
export const mockNotLoggedInMessage = 'Silakan login terlebih dahulu.'
export const mockForgotPasswordUrl = '/api/auth/forgot-password'
export const mockResetPasswordUrl = '/api/auth/reset-password'
export const mockForgotPasswordRequest = { email: 'admin@example.com' }
export const mockForgotPasswordRequestBody = '{"email":"admin@example.com"}'
export const mockResetPasswordRequest = { token: 'reset-token', password: 'new-secret-password' }
export const mockResetPasswordRequestBody =
  '{"token":"reset-token","password":"new-secret-password"}'
export const mockInvalidResetLinkMessage = 'Link reset tidak valid atau sudah kedaluwarsa.'
