import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { createBooking } from '../api/bookings'
import { getCars } from '../api/cars'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import type { Role } from '../types'
import { carTitle } from '../utils/format'
import { FormField } from './FormField'
import { Icon } from './Icon'
import styles from './BookingForm.module.css'

export function BookingForm({ onCreated, compact = false }: { onCreated?: () => void; compact?: boolean }) {
  const { data: cars, loading, error, reload } = useLoad(() => getCars(), [])
  const { busy, run } = useAction()
  const [form, setForm] = useState({ carId: '', desiredAt: '', comment: '' })
  const [formError, setFormError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!form.carId || !form.desiredAt) {
      setFormError('Выберите автомобиль, дату и время')
      return
    }
    if (new Date(form.desiredAt) <= new Date()) {
      setFormError('Дата и время должны быть в будущем')
      return
    }
    setFormError('')
    const ok = await run(
      () =>
        createBooking({
          carId: Number(form.carId),
          desiredAt: new Date(form.desiredAt).toISOString(),
          comment: form.comment.trim() || undefined,
        }),
      'Заявка отправлена',
    )
    if (ok) {
      setForm({ carId: '', desiredAt: '', comment: '' })
      onCreated?.()
    }
  }

  if (!compact && cars?.length === 0) {
    return (
      <p className="card">
        Чтобы записаться, сначала <Link to="/cars">добавьте автомобиль</Link>.
      </p>
    )
  }

  return (
    <form className={compact ? styles.banner : 'card formGrid'} onSubmit={submit} noValidate>
      {compact && <h2>Запись на ремонт</h2>}
      <FormField label="Автомобиль">
        <select disabled={loading || !cars?.length} value={form.carId} onChange={(e) => setForm({ ...form, carId: e.target.value })}>
          <option value="">{loading ? 'Загрузка…' : 'Выбрать автомобиль'}</option>
          {cars?.map((car) => (
            <option key={car.id} value={car.id}>
              {carTitle(car)}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label={compact ? 'Дата и время' : 'Желаемые дата и время'}>
        <input
          type="datetime-local"
          value={form.desiredAt}
          onChange={(e) => setForm({ ...form, desiredAt: e.target.value })}
        />
      </FormField>
      {!compact && (
        <FormField label="Комментарий">
          <input value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
        </FormField>
      )}
      {compact && cars?.length === 0 ? (
        <Link className="buttonLink" to="/cars">Добавить автомобиль</Link>
      ) : (
        <button type="submit" disabled={busy || loading || Boolean(error)}>
          Записаться {compact && <Icon name="arrow" size={17} />}
        </button>
      )}
      {error && (
        <p className={compact ? styles.message : 'error'} role="alert">
          {error} <button type="button" className="secondary" onClick={reload}>Повторить</button>
        </p>
      )}
      {formError && <p className={compact ? styles.message : 'error'} role="alert">{formError}</p>}
    </form>
  )
}

export function HomeBooking({ role }: { role?: Role }) {
  if (role === 'client') {
    return <BookingForm compact />
  }

  if (role) {
    return (
      <section className={`${styles.banner} ${styles.staff}`} aria-label="Запись на ремонт">
        <h2>Запись на ремонт</h2>
        <Link className="buttonLink" to={role === 'master' ? '/orders' : '/bookings'}>
          {role === 'master' ? 'Мои заказы' : 'Открыть заявки'} <Icon name="arrow" size={17} />
        </Link>
      </section>
    )
  }

  return (
    <section className={styles.banner} aria-label="Запись на ремонт">
      <h2>Запись на ремонт</h2>
      <FormField label="Автомобиль"><select disabled><option>Выбрать автомобиль</option></select></FormField>
      <FormField label="Дата и время"><select disabled><option>Выбрать время</option></select></FormField>
      <Link className="buttonLink" to="/login" state={{ from: '/' }}>
        Записаться <Icon name="arrow" size={17} />
      </Link>
    </section>
  )
}
