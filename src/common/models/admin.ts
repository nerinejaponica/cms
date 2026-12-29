export type Admin = {
  id: number
  email: string
}

export type Session = {
  admin: Admin
}

export type LoginRequest = {
  email: string
  password: string
}

export type ForgotPasswordRequest = {
  email: string
}

export type ResetPasswordRequest = {
  token: string
  password: string
}
