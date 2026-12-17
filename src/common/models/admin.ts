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
