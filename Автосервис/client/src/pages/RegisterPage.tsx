import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { UserFields } from '../components/UserFields'
import { register } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store'
import { cleanUser, EMPTY_USER } from '../utils/emptyUser'
import { validateUser, type UserErrors } from '../utils/validateUser'
import { AuthPanel } from './AuthPanel'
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
    <AuthPanel title="Регистрация" description="Создайте аккаунт, чтобы добавить автомобиль и записаться на ремонт." wide onSubmit={submit}>
      <div className={styles.fields}><UserFields value={form} errors={errors} onChange={setForm} /></div>
      {serverError && <p className={styles.error} role="alert">{serverError}</p>}
      <button type="submit" disabled={busy}>
        {busy ? 'Регистрируем…' : 'Зарегистрироваться'}
      </button>
      <p className={styles.foot}>
        Уже есть аккаунт? <Link to="/login">Войдите</Link>
      </p>
    </AuthPanel>
  )
}
