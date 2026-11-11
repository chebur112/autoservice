import { useState, type FormEvent } from 'react'
import { changePassword, updateProfile } from '../api/auth'
import { FormField } from '../components/FormField'
import { ROLE_LABELS } from '../constants/labels'
import { useAction } from '../hooks/useAction'
import { logout, restoreSession } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store'
import { validateUser, type UserErrors } from '../utils/validateUser'

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)!
  const { busy, run } = useAction()
  const [form, setForm] = useState({
    lastname: user.lastname,
    firstname: user.firstname,
    middlename: user.middlename ?? '',
    phone: user.phone,
  })
  const [errors, setErrors] = useState<UserErrors>({})
  const [passwords, setPasswords] = useState({ current: '', next: '', repeat: '' })
  const [passwordError, setPasswordError] = useState('')

  async function saveProfile(event: FormEvent) {
    event.preventDefault()
    const found = validateUser({ ...form, username: user.username, password: '' }, false)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    const ok = await run(
      () => updateProfile({ ...form, middlename: form.middlename.trim() || undefined }),
      'Данные сохранены',
    )
    if (ok) {
      void dispatch(restoreSession())
    }
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault()
    if (passwords.next.length < 6 || passwords.next.length > 72) {
      setPasswordError('Новый пароль — от 6 до 72 символов')
      return
    }
    if (passwords.next !== passwords.repeat) {
      setPasswordError('Новый пароль и повтор не совпадают')
      return
    }
    setPasswordError('')
    if (await run(() => changePassword(passwords.current, passwords.next), 'Пароль изменён. Войдите с новым паролем')) {
      dispatch(logout())
    }
  }

  return (
    <div className="stack">
      <h1>Профиль</h1>
      <p className="muted">
        Логин {user.username}, роль: {ROLE_LABELS[user.role].toLowerCase()}
      </p>

      <form className="card stack" onSubmit={saveProfile} noValidate>
        <h2>Личные данные</h2>
        <div className="formGrid">
          <FormField label="Фамилия" error={errors.lastname}>
            <input value={form.lastname} onChange={(e) => setForm({ ...form, lastname: e.target.value })} />
          </FormField>
          <FormField label="Имя" error={errors.firstname}>
            <input value={form.firstname} onChange={(e) => setForm({ ...form, firstname: e.target.value })} />
          </FormField>
          <FormField label="Отчество (необязательно)" error={errors.middlename}>
            <input value={form.middlename} onChange={(e) => setForm({ ...form, middlename: e.target.value })} />
          </FormField>
          <FormField label="Телефон" error={errors.phone}>
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </FormField>
        </div>
        <div className="actions">
          <button type="submit" disabled={busy}>
            Сохранить данные
          </button>
        </div>
      </form>

      <form className="card stack" onSubmit={savePassword} noValidate>
        <h2>Смена пароля</h2>
        <p className="muted">После смены пароля все прежние входы перестанут действовать, войти нужно будет заново.</p>
        <div className="formGrid">
          <FormField label="Текущий пароль">
            <input
              type="password"
              autoComplete="current-password"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
            />
          </FormField>
          <FormField label="Новый пароль">
            <input
              type="password"
              autoComplete="new-password"
              value={passwords.next}
              onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
            />
          </FormField>
          <FormField label="Повторите новый пароль" error={passwordError}>
            <input
              type="password"
              autoComplete="new-password"
              value={passwords.repeat}
              onChange={(e) => setPasswords({ ...passwords, repeat: e.target.value })}
            />
          </FormField>
        </div>
        <div className="actions">
          <button type="submit" disabled={busy || !passwords.current}>
            Сменить пароль
          </button>
        </div>
      </form>
    </div>
  )
}
