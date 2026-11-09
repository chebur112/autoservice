import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { cancelBooking, confirmBooking, createBooking, getBookings, rejectBooking } from '../api/bookings'
import { getCars } from '../api/cars'
import { CarLabel } from '../components/CarLabel'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { StatusBadge } from '../components/StatusBadge'
import { BOOKING_STATUS_LABELS } from '../constants/labels'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import { useAppSelector } from '../store'
import type { Booking, BookingStatus } from '../types'
import { carTitle, formatDateTime, formatPhone, fullName } from '../utils/format'

const EMPTY_FILTERS = { status: '' as BookingStatus | '', dateFrom: '', dateTo: '' }

export function BookingsPage() {
  const user = useAppSelector((state) => state.auth.user)!
  const isClient = user.role === 'client'
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const { data: bookings, loading, error, reload } = useLoad(
    () =>
      getBookings({
        status: filters.status || undefined,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo ? `${filters.dateTo}T23:59:59` : undefined,
      }),
    [filters],
  )
  const { busy, run } = useAction()

  async function act(action: () => Promise<unknown>, text: string) {
    if (await run(action, text)) {
      reload()
    }
  }

  function reject(booking: Booking) {
    const reason = window.prompt('Причина отказа')?.trim()
    if (reason) {
      void act(() => rejectBooking(booking.id, reason), 'Заявка отклонена')
    }
  }

  return (
    <div className="stack">
      <h1>Заявки</h1>
      {isClient && <BookingForm onCreated={reload} />}

      {!isClient && (
        <div className="filters">
          <FormField label="Статус">
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value as BookingStatus | '' })}
            >
              <option value="">Все</option>
              {Object.entries(BOOKING_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Дата визита с">
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
            />
          </FormField>
          <FormField label="по">
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            />
          </FormField>
          <button type="button" className="secondary" onClick={() => setFilters(EMPTY_FILTERS)}>
            Сбросить
          </button>
        </div>
      )}

      <LoadState loading={loading} error={error} empty={bookings?.length === 0} emptyText="Заявок нет" />
      {bookings && bookings.length > 0 && (
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Визит</th>
                <th>Автомобиль</th>
                {!isClient && <th>Клиент</th>}
                <th>Комментарий</th>
                <th>Статус</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="nowrap">{formatDateTime(booking.desired_at)}</td>
                  <td>
                    <CarLabel car={booking.car} />
                  </td>
                  {!isClient && (
                    <td>
                      {fullName(booking.client)}
                      <div className="muted nowrap">{booking.client && formatPhone(booking.client.phone)}</div>
                    </td>
                  )}
                  <td>
                    {booking.comment ?? '—'}
                    {booking.reject_reason && <div className="error">Причина: {booking.reject_reason}</div>}
                  </td>
                  <td>
                    <StatusBadge kind="booking" status={booking.status} />
                  </td>
                  <td>
                    <div className="actions">
                      {isClient && booking.status === 'pending' && (
                        <button
                          type="button"
                          className="danger"
                          disabled={busy}
                          onClick={() =>
                            window.confirm('Отменить заявку?') &&
                            act(() => cancelBooking(booking.id), 'Заявка отменена')
                          }
                        >
                          Отменить
                        </button>
                      )}
                      {!isClient && booking.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => act(() => confirmBooking(booking.id), 'Заявка подтверждена')}
                          >
                            Подтвердить
                          </button>
                          <button type="button" className="danger" disabled={busy} onClick={() => reject(booking)}>
                            Отклонить
                          </button>
                        </>
                      )}
                      {!isClient && booking.status === 'confirmed' && (
                        <Link to={`/orders/new?bookingId=${booking.id}`}>Создать заказ</Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function BookingForm({ onCreated }: { onCreated: () => void }) {
  const { data: cars } = useLoad(() => getCars(), [])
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
      onCreated()
    }
  }

  if (cars && cars.length === 0) {
    return (
      <p className="card">
        Чтобы записаться, сначала <Link to="/cars">добавьте автомобиль</Link>.
      </p>
    )
  }

  return (
    <form className="card formGrid" onSubmit={submit} noValidate>
      <FormField label="Автомобиль">
        <select value={form.carId} onChange={(e) => setForm({ ...form, carId: e.target.value })}>
          <option value="">Выберите</option>
          {cars?.map((car) => (
            <option key={car.id} value={car.id}>
              {carTitle(car)}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Желаемые дата и время">
        <input
          type="datetime-local"
          value={form.desiredAt}
          onChange={(e) => setForm({ ...form, desiredAt: e.target.value })}
        />
      </FormField>
      <FormField label="Комментарий">
        <input value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
      </FormField>
      <button type="submit" disabled={busy}>
        Записаться
      </button>
      {formError && <p className="error">{formError}</p>}
    </form>
  )
}
