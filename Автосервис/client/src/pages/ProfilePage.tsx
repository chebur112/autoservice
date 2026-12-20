import { useState, type FormEvent } from 'react'
import { changePassword, updateProfile } from '../api/auth'
import { FormField } from '../components/FormField'
import { Icon } from '../components/Icon'
import { ROLE_LABELS } from '../constants/labels'
import { useAction } from '../hooks/useAction'
import { logout, restoreSession } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store'
import { validateUser, type UserErrors } from '../utils/validateUser'
import { fullName } from '../utils/format'
import styles from './ProfilePage.module.css'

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
    <div className={styles.page}>
      <h1>Профиль</h1>
      <header className={styles.identity}>
        <span className={styles.avatar}><Icon name="user" size={27} /></span>
        <div><h2>{fullName(user)}</h2><p>{user.username}</p></div>
        <span className={styles.role}>{ROLE_LABELS[user.role]}</span>
      </header>

      <div className={styles.panels}>
        <form className={styles.panel} aria-labelledby="personal-heading" onSubmit={saveProfile} noValidate>
          <h2 id="personal-heading">Личные данные</h2>
          <div className={styles.fields}>
            <FormField label="Фамилия" error={errors.lastname}>
              <input autoComplete="family-name" aria-invalid={Boolean(errors.lastname)} value={form.lastname} onChange={(e) => setForm({ ...form, lastname: e.target.value })} />
            </FormField>
            <FormField label="Имя" error={errors.firstname}>
              <input autoComplete="given-name" aria-invalid={Boolean(errors.firstname)} value={form.firstname} onChange={(e) => setForm({ ...form, firstname: e.target.value })} />
            </FormField>
            <FormField label="Отчество (необязательно)" error={errors.middlename}>
              <input autoComplete="additional-name" aria-invalid={Boolean(errors.middlename)} value={form.middlename} onChange={(e) => setForm({ ...form, middlename: e.target.value })} />
            </FormField>
            <FormField label="Телефон" error={errors.phone}>
              <input type="tel" autoComplete="tel" aria-invalid={Boolean(errors.phone)} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </FormField>
          </div>
          <div className="actions">
            <button type="submit" disabled={busy}>
              Сохранить данные
            </button>
          </div>
        </form>

        <form className={styles.panel} aria-labelledby="password-heading" onSubmit={savePassword} noValidate>
          <h2 id="password-heading">Смена пароля</h2>
          <p>После смены пароля нужно будет войти заново.</p>
          <div className={styles.passwordFields}>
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
                aria-invalid={Boolean(passwordError)}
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
    </div>
  )
}
