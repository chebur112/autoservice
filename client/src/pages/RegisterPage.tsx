import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { UserFields } from '../components/UserFields'
import { register } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store'
import { cleanUser, EMPTY_USER } from '../utils/emptyUser'
import { validateUser, type UserErrors } from '../utils/validateUser'
import styles from './AuthPage.module.css'

export function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector((state) => state.auth.user)
  const [form, setForm] = useState(EMPTY_USER)
  const [errors, setErrors] = useState<UserErrors>({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const data = cleanUser(form)
    const found = validateUser(data)
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length > 0) {
      return
    }
    setBusy(true)
    const result = await dispatch(register(data))
    setBusy(false)
    if (register.rejected.match(result)) {
      setServerError(String(result.payload))
      return
    }
    navigate('/cars', { replace: true })
  }

  return (
    <form className={`card ${styles.form}`} onSubmit={submit} noValidate>
      <h1>Регистрация</h1>
      <UserFields value={form} errors={errors} onChange={setForm} />
      {serverError && <p className="error">{serverError}</p>}
      <button type="submit" disabled={busy}>
        {busy ? 'Регистрируем…' : 'Зарегистрироваться'}
      </button>
      <p className="muted">
        Уже есть аккаунт? <Link to="/login">Войдите</Link>
      </p>
    </form>
  )
}
