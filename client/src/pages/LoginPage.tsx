import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { FormField } from '../components/FormField'
import { login } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store'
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

  if (user) {
    return <Navigate to="/" replace />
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
    const from = (location.state as { from?: string } | null)?.from
    navigate(from ?? '/', { replace: true })
  }

  return (
    <form className={`card ${styles.form}`} onSubmit={submit} noValidate>
      <h1>Вход</h1>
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
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={busy}>
        {busy ? 'Входим…' : 'Войти'}
      </button>
      <p className="muted">
        Нет аккаунта? <Link to="/register">Зарегистрируйтесь</Link>
      </p>
    </form>
  )
}
