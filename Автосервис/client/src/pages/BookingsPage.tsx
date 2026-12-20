import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelBooking, confirmBooking, getBookings, rejectBooking } from '../api/bookings'
import { BookingForm } from '../components/BookingForm'
import { CarLabel } from '../components/CarLabel'
import { useConfirm } from '../components/confirm/ConfirmContext'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { Pagination } from '../components/Pagination'
import { StatusBadge } from '../components/StatusBadge'
import { BOOKING_STATUS_LABELS } from '../constants/labels'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import { useAppSelector } from '../store'
import type { Booking, BookingStatus } from '../types'
import { formatDateTime, formatPhone, fullName } from '../utils/format'

const EMPTY_FILTERS = { status: '' as BookingStatus | '', dateFrom: '', dateTo: '' }

export function BookingsPage() {
  const user = useAppSelector((state) => state.auth.user)!
  const isClient = user.role === 'client'
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useLoad(
    () =>
      getBookings({
        status: filters.status || undefined,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo ? `${filters.dateTo}T23:59:59` : undefined,
        page,
        limit: 10,
      }),
    [filters, page],
  )
  const bookings = data?.items
  const { busy, run } = useAction()
  const confirm = useConfirm()

  function changeFilters(next: typeof EMPTY_FILTERS) {
    setFilters(next)
    setPage(1)
  }

  async function act(action: () => Promise<unknown>, text: string) {
    if (await run(action, text)) {
      reload()
    }
  }

  async function reject(booking: Booking) {
    const reason = await confirm({
      title: 'Отклонить заявку?',
      message: 'Клиент увидит причину отказа в списке своих заявок.',
      inputLabel: 'Причина отказа',
      confirmLabel: 'Отклонить',
      danger: true,
    })
    if (reason) {
      await act(() => rejectBooking(booking.id, reason), 'Заявка отклонена')
    }
  }

  async function cancel(booking: Booking) {
    const answer = await confirm({ title: 'Отменить заявку?', confirmLabel: 'Отменить заявку', danger: true })
    if (answer !== null) {
      await act(() => cancelBooking(booking.id), 'Заявка отменена')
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
              onChange={(e) => changeFilters({ ...filters, status: e.target.value as BookingStatus | '' })}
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
              onChange={(e) => changeFilters({ ...filters, dateFrom: e.target.value })}
            />
          </FormField>
          <FormField label="по">
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => changeFilters({ ...filters, dateTo: e.target.value })}
            />
          </FormField>
          <button type="button" className="secondary" onClick={() => changeFilters(EMPTY_FILTERS)}>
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
                          onClick={() => cancel(booking)}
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
                      {!isClient && booking.status === 'confirmed' && !booking.order && (
                        <Link to={`/orders/new?bookingId=${booking.id}`}>Создать заказ</Link>
                      )}
                      {booking.order && <Link to={`/orders/${booking.order.id}`}>Заказ № {booking.order.id}</Link>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  )
}
