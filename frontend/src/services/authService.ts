import { apiRequest } from './api'
import { AuthResponse, LoginCredentials, SignupData, User } from '../types/auth'

export const getStoredToken = (): string | null => {
  return localStorage.getItem('access_token')
}

export const setStoredToken = (token: string): void => {
  localStorage.setItem('access_token', token)
}

export const removeStoredToken = (): void => {
  localStorage.removeItem('access_token')
}

export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  return apiRequest.post<AuthResponse>('/auth/login', credentials)
}

export const signup = async (data: SignupData): Promise<AuthResponse> => {
  return apiRequest.post<AuthResponse>('/auth/signup', data)
}

export const getCurrentUser = async (): Promise<User> => {
  return apiRequest.get<User>('/auth/me')
}

export const refreshToken = async (): Promise<AuthResponse> => {
  return apiRequest.post<AuthResponse>('/auth/refresh')
}

export const logout = async (): Promise<{ message: string }> => {
  return apiRequest.post('/auth/logout')
}

export const validateToken = async (): Promise<{ valid: boolean; user_id: string; username: string }> => {
  return apiRequest.get('/auth/validate')
}
