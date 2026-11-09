import type { RegisterData } from '../api/auth'

export type UserErrors = Partial<Record<keyof RegisterData, string>>

export function validateUser(data: RegisterData, passwordRequired = true): UserErrors {
  const errors: UserErrors = {}
  if (!/^[a-zA-Z0-9_.-]{3,50}$/.test(data.username)) {
    errors.username = 'От 3 до 50 символов: латинские буквы, цифры, _ . -'
  }
  if ((passwordRequired || data.password) && (data.password.length < 6 || data.password.length > 72)) {
    errors.password = 'От 6 до 72 символов'
  }
  if (!data.firstname.trim() || data.firstname.length > 30) {
    errors.firstname = 'Укажите имя (до 30 символов)'
  }
  if (!data.lastname.trim() || data.lastname.length > 30) {
    errors.lastname = 'Укажите фамилию (до 30 символов)'
  }
  if ((data.middlename ?? '').length > 30) {
    errors.middlename = 'Не длиннее 30 символов'
  }
  if (!/^\+?\d{10,15}$/.test(data.phone)) {
    errors.phone = 'От 10 до 15 цифр, в начале можно +'
  }
  return errors
}
