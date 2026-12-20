import type { RegisterData } from '../api/auth'

export const EMPTY_USER: RegisterData = {
  username: '',
  password: '',
  firstname: '',
  lastname: '',
  middlename: '',
  phone: '',
}

export function cleanUser(data: RegisterData): RegisterData {
  return { ...data, username: data.username.trim(), middlename: data.middlename?.trim() || undefined }
}
