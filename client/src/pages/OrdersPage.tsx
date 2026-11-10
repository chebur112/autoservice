import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getUsers } from '../api/users'
import { CarLabel } from '../components/CarLabel'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { Pagination } from '../components/Pagination'
import { StatusBadge } from '../components/StatusBadge'
import { ORDER_STATUS_LABELS } from '../constants/labels'
import { useLoad } from '../hooks/useLoad'
import { useAppDispatch, useAppSelector } from '../store'
import { fetchOrders, resetFilters, setFilters, setPage } from '../store/ordersSlice'
import type { OrderStatus } from '../types'
import { formatDate, formatPrice, fullName } from '../utils/format'

export function OrdersPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)!
  const { items, total, page, pages, filters, loading, error } = useAppSelector((state) => state.orders)
  const isStaff = user.role === 'receptionist' || user.role === 'admin'
  const { data: masters } = useLoad(
    () => (isStaff ? getUsers({ role: 'master', limit: 50 }) : Promise.resolve(null)),
    [isStaff],
  )

  useEffect(() => {
    if (user.role === 'master') {
      dispatch(setFilters({ active: true }))
    }
  }, [dispatch, user.role])

  useEffect(() => {
    void dispatch(fetchOrders())
  }, [dispatch, filters, page])

  const visible = items

  return (
    <div className="stack">
      <h1>{isStaff ? 'Заказ-наряды' : 'Мои заказы'}</h1>
      <div className="filters">
        <FormField label="Статус">
          <select
            value={filters.status}
            onChange={(e) => dispatch(setFilters({ status: e.target.value as OrderStatus | '' }))}
          >
            <option value="">Все</option>
            {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
        {isStaff && (
          <FormField label="Мастер">
            <select value={filters.masterId} onChange={(e) => dispatch(setFilters({ masterId: e.target.value }))}>
              <option value="">Все</option>
              {masters?.items.map((master) => (
                <option key={master.id} value={master.id}>
                  {fullName(master)}
                </option>
              ))}
            </select>
          </FormField>
        )}
        <FormField label="Создан с">
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => dispatch(setFilters({ dateFrom: e.target.value }))}
          />
        </FormField>
        <FormField label="по">
          <input type="date" value={filters.dateTo} onChange={(e) => dispatch(setFilters({ dateTo: e.target.value }))} />
        </FormField>
        {user.role === 'master' && (
          <label className="actions">
            <input
              type="checkbox"
              checked={filters.active}
              onChange={(e) => dispatch(setFilters({ active: e.target.checked }))}
            />
            Только активные
          </label>
        )}
        <div className="actions">
          <button type="button" className="secondary" onClick={() => dispatch(resetFilters())}>
            Сбросить
          </button>
          {isStaff && <Link to="/orders/new">Новый заказ</Link>}
        </div>
      </div>

      <LoadState loading={loading} error={error} empty={visible.length === 0} emptyText="Заказов не найдено" />
      {!loading && visible.length > 0 && (
        <>
          <p className="muted">Всего заказов: {total}</p>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Создан</th>
                  <th>Автомобиль</th>
                  {user.role !== 'client' && <th>Клиент</th>}
                  {user.role !== 'master' && <th>Мастер</th>}
                  <th>Статус</th>
                  <th className="right">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link to={`/orders/${order.id}`}>№ {order.id}</Link>
                    </td>
                    <td className="nowrap">{formatDate(order.created_at)}</td>
                    <td>
                      <CarLabel car={order.car} />
                    </td>
                    {user.role !== 'client' && <td>{fullName(order.car?.owner)}</td>}
                    {user.role !== 'master' && <td>{fullName(order.master)}</td>}
                    <td>
                      <StatusBadge kind="order" status={order.status} />
                    </td>
                    <td className="right nowrap">{formatPrice(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onChange={(next) => dispatch(setPage(next))} />
        </>
      )}
    </div>
  )
}
