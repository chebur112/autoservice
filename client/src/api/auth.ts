import type { AuthResponse, User } from '../types'
import { api } from './client'

export interface RegisterData {
  username: string
  password: string
  firstname: string
  lastname: string
  middlename?: string
  phone: string
}

export async function login(username: string, password: string) {
  return (await api.post<AuthResponse>('/auth/login', { username, password })).data
}

export async function register(data: RegisterData) {
  return (await api.post<AuthResponse>('/auth/register', data)).data
}

export async function getMe() {
  return (await api.get<User>('/auth/me')).data
}
