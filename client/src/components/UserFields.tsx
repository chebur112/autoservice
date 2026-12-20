import type { ChangeEvent } from 'react'
import type { RegisterData } from '../api/auth'
import type { UserErrors } from '../utils/validateUser'
import { FormField } from './FormField'

interface Props {
  value: RegisterData
  errors: UserErrors
  onChange: (value: RegisterData) => void
  hidePassword?: boolean
}

export function UserFields({ value, errors, onChange, hidePassword }: Props) {
  const field = (name: keyof RegisterData) => ({
    value: value[name] ?? '',
    'aria-invalid': Boolean(errors[name]),
    onChange: (e: ChangeEvent<HTMLInputElement>) => onChange({ ...value, [name]: e.target.value }),
  })

  return (
    <>
      <FormField label="Логин" error={errors.username}>
        <input autoComplete="username" {...field('username')} />
      </FormField>
      {!hidePassword && (
        <FormField label="Пароль" error={errors.password}>
          <input type="password" autoComplete="new-password" {...field('password')} />
        </FormField>
      )}
      <FormField label="Фамилия" error={errors.lastname}>
        <input autoComplete="family-name" {...field('lastname')} />
      </FormField>
      <FormField label="Имя" error={errors.firstname}>
        <input autoComplete="given-name" {...field('firstname')} />
      </FormField>
      <FormField label="Отчество (необязательно)" error={errors.middlename}>
        <input autoComplete="additional-name" {...field('middlename')} />
      </FormField>
      <FormField label="Телефон" error={errors.phone}>
        <input type="tel" autoComplete="tel" placeholder="+79001234567" {...field('phone')} />
      </FormField>
    </>
  )
}
