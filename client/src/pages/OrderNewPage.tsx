import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getBookings } from '../api/bookings'
import { getCars } from '../api/cars'
import { createOrder } from '../api/orders'
import { getUsers } from '../api/users'
import { FormField } from '../components/FormField'
import { useAction } from '../hooks/useAction'
import { useDebounced } from '../hooks/useDebounced'
import { useLoad } from '../hooks/useLoad'
import { carTitle, formatDateTime, fullName } from '../utils/format'

export function OrderNewPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState<'booking' | 'direct'>(searchParams.get('bookingId') ? 'booking' : 'direct')
  const [form, setForm] = useState({
    bookingId: searchParams.get('bookingId') ?? '',
    clientSearch: '',
    clientId: '',
    carId: '',
    masterId: '',
    complaint: '',
    mileage: '',
  })
  const [formError, setFormError] = useState('')
  const { busy, run } = useAction()

  const { data: bookingsPage } = useLoad(() => getBookings({ status: 'confirmed', limit: 50 }), [])
  const bookings = bookingsPage?.items.filter((booking) => !booking.order)
  const clientSearch = useDebounced(form.clientSearch.trim())
  const { data: masters } = useLoad(() => getUsers({ role: 'master', limit: 50 }), [])
  const { data: clients } = useLoad(
    () => getUsers({ role: 'client', search: clientSearch || undefined, limit: 20 }),
    [clientSearch],
  )
  const { data: cars } = useLoad(
    () => (form.clientId ? getCars(Number(form.clientId)) : Promise.resolve([])),
    [form.clientId],
  )

  function pickBooking(bookingId: string) {
    const booking = bookings?.find((item) => String(item.id) === bookingId)
    setForm({ ...form, bookingId, complaint: form.complaint || booking?.comment || '' })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const target = mode === 'booking' ? form.bookingId : form.carId
    if (!target || !form.masterId || !form.complaint.trim()) {
      setFormError(
        mode === 'booking'
          ? 'Выберите заявку и мастера, опишите проблему'
          : 'Выберите клиента, автомобиль и мастера, опишите проблему',
      )
      return
    }
    const mileage = form.mileage ? Number(form.mileage) : undefined
    if (mileage !== undefined && (!Number.isInteger(mileage) || mileage < 0)) {
      setFormError('Пробег — целое число километров, не меньше 0')
      return
    }
    setFormError('')
    const result: { id?: number } = {}
    await run(async () => {
      const order = await createOrder({
        bookingId: mode === 'booking' ? Number(form.bookingId) : undefined,
        carId: mode === 'direct' ? Number(form.carId) : undefined,
        masterId: Number(form.masterId),
        complaint: form.complaint.trim(),
        mileage,
      })
      result.id = order.id
    }, 'Заказ-наряд создан')
    if (result.id) {
      navigate(`/orders/${result.id}`)
    }
  }

  return (
    <form className="card stack" onSubmit={submit} noValidate>
      <h1>Новый заказ-наряд</h1>
      <div className="actions" role="radiogroup" aria-label="Основание заказа">
        <label className="actions">
          <input type="radio" checked={mode === 'booking'} onChange={() => setMode('booking')} />
          По заявке
        </label>
        <label className="actions">
          <input type="radio" checked={mode === 'direct'} onChange={() => setMode('direct')} />
          Без записи
        </label>
      </div>

      <div className="formGrid">
        {mode === 'booking' ? (
          <FormField label="Подтверждённая заявка">
            <select value={form.bookingId} onChange={(e) => pickBooking(e.target.value)}>
              <option value="">Выберите</option>
              {bookings?.map((booking) => (
                <option key={booking.id} value={booking.id}>
                  {formatDateTime(booking.desired_at)}, {fullName(booking.client)}, {carTitle(booking.car)}
                </option>
              ))}
            </select>
          </FormField>
        ) : (
          <>
            <FormField label="Поиск клиента">
              <input
                value={form.clientSearch}
                placeholder="ФИО или логин"
                onChange={(e) => setForm({ ...form, clientSearch: e.target.value })}
              />
            </FormField>
            <FormField label="Клиент">
              <select
                value={form.clientId}
                onChange={(e) => setForm({ ...form, clientId: e.target.value, carId: '' })}
              >
                <option value="">Выберите</option>
                {clients?.items.map((client) => (
                  <option key={client.id} value={client.id}>
                    {fullName(client)} ({client.username})
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Автомобиль">
              <select
                value={form.carId}
                disabled={!form.clientId}
                onChange={(e) => setForm({ ...form, carId: e.target.value })}
              >
                <option value="">{cars?.length === 0 && form.clientId ? 'У клиента нет автомобилей' : 'Выберите'}</option>
                {cars?.map((car) => (
                  <option key={car.id} value={car.id}>
                    {carTitle(car)}
                  </option>
                ))}
              </select>
            </FormField>
          </>
        )}
        <FormField label="Мастер">
          <select value={form.masterId} onChange={(e) => setForm({ ...form, masterId: e.target.value })}>
            <option value="">Выберите</option>
            {masters?.items.map((master) => (
              <option key={master.id} value={master.id}>
                {fullName(master)}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField label="Пробег, км">
        <input
          type="number"
          min="0"
          inputMode="numeric"
          value={form.mileage}
          onChange={(e) => setForm({ ...form, mileage: e.target.value })}
        />
      </FormField>
      <FormField label="Описание проблемы">
        <textarea rows={3} value={form.complaint} onChange={(e) => setForm({ ...form, complaint: e.target.value })} />
      </FormField>
      {formError && <p className="error">{formError}</p>}
      <div className="actions">
        <button type="submit" disabled={busy}>
          Создать заказ
        </button>
      </div>
    </form>
  )
}
