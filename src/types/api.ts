export interface ApiResponse<T> {
  data: T | null
  error: string | null
  message?: string
}

export interface AuthResponse {
  user: any
  session: any
  error?: string
}
