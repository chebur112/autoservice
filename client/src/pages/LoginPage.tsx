import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { FormField } from '../components/FormField'
import { login } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store'
import { AuthPanel } from './AuthPanel'
import styles from './AuthPage.module.css'

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAppSelector((state) => state.auth.user)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  if (user) {
    return <Navigate to={from} replace />
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!username.trim() || !password) {
      setError('Введите логин и пароль')
      return
    }
    setBusy(true)
    setError('')
    const result = await dispatch(login({ username: username.trim(), password }))
    setBusy(false)
    if (login.rejected.match(result)) {
      setError(String(result.payload))
      return
    }
    navigate(from, { replace: true })
  }

  return (
    <AuthPanel title="Вход" description="Войдите, чтобы управлять автомобилями, заявками и заказами." onSubmit={submit}>
      <FormField label="Логин">
        <input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
      </FormField>
      <FormField label="Пароль">
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </FormField>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" disabled={busy}>
        {busy ? 'Входим…' : 'Войти'}
      </button>
      <p className={styles.foot}>
        Нет аккаунта? <Link to="/register">Зарегистрируйтесь</Link>
      </p>
    </AuthPanel>
  )
}
