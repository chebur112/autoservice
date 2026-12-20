import type { Page, Role, User } from '../types'
import type { RegisterData } from './auth'
import { api } from './client'

export interface UsersParams {
  role?: Role
  search?: string
  page?: number
  limit?: number
}

export type UserData = RegisterData & { role: Role }

export async function getUsers(params: UsersParams) {
  return (await api.get<Page<User>>('/users', { params })).data
}

export async function createUser(data: UserData) {
  return (await api.post<User>('/users', data)).data
}

export async function createClient(data: RegisterData) {
  return (await api.post<User>('/users/clients', data)).data
}

export async function updateClient(id: number, data: Partial<RegisterData>) {
  return (await api.patch<User>(`/users/clients/${id}`, data)).data
}

export async function updateUser(id: number, data: Partial<UserData>) {
  return (await api.patch<User>(`/users/${id}`, data)).data
}

export async function deleteUser(id: number) {
  await api.delete(`/users/${id}`)
}
