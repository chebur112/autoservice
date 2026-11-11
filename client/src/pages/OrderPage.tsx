import { useParams } from 'react-router-dom'
import * as ordersApi from '../api/orders'
import { CarLabel } from '../components/CarLabel'
import { useConfirm } from '../components/confirm/ConfirmContext'
import { LoadState } from '../components/LoadState'
import { DiagnosisForm } from '../components/order/DiagnosisForm'
import { OrderHistory } from '../components/order/OrderHistory'
import { OrderItems } from '../components/order/OrderItems'
import { OrderPhotos } from '../components/order/OrderPhotos'
import { StatusBadge } from '../components/StatusBadge'
import { StatusProgress } from '../components/StatusProgress'
import { ORDER_STATUS_LABELS } from '../constants/labels'
import { actionLabel } from '../constants/orderActions'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import { useAppSelector } from '../store'
import type { Order, OrderStatus } from '../types'
import { formatDate, formatDateTime, formatPhone, formatPrice, fullName } from '../utils/format'
import styles from './OrderPage.module.css'

export function OrderPage() {
  const id = Number(useParams().id)
  const user = useAppSelector((state) => state.auth.user)!
  const { data: order, setData: setOrder, loading, error, reload } = useLoad(() => ordersApi.getOrder(id), [id])
  const { busy, run } = useAction()
  const confirm = useConfirm()

  if (!order) {
    return <LoadState loading={loading} error={error} />
  }

  const transitions = order.actions?.transitions ?? []
  const itemsCount = (order.services?.length ?? 0) + (order.parts?.length ?? 0)

  async function update(action: () => Promise<Order>, text: string) {
    await run(async () => setOrder(await action()), text)
  }

  async function changeStatus(to: OrderStatus) {
    let reason: string | undefined
    if (to === 'cancelled') {
      const answer = await confirm({
        title: actionLabel(to, user.role),
        message: 'Запчасти вернутся на склад. Действие нельзя отменить.',
        inputLabel: 'Причина отмены',
        confirmLabel: actionLabel(to, user.role),
        danger: true,
      })
      if (answer === null) {
        return
      }
      reason = answer
    }
    if (to === 'in_work') {
      const answer = await confirm({
        title: 'Подтвердить стоимость ремонта?',
        message: `Итого к оплате: ${formatPrice(order!.total)}. После подтверждения мастер начнёт работы.`,
        confirmLabel: 'Подтвердить',
      })
      if (answer === null) {
        return
      }
    }
    await update(() => ordersApi.changeOrderStatus(id, to, reason), `Статус: ${ORDER_STATUS_LABELS[to]}`)
  }

  return (
    <div className="stack">
      <header className={styles.sheetHead}>
        <h1 className={styles.number}>Заказ-наряд №&nbsp;{String(order.id).padStart(6, '0')}</h1>
        <div className="actions">
          <StatusBadge kind="order" status={order.status} />
          <button type="button" className="secondary" onClick={() => window.print()}>
            Печать
          </button>
        </div>
      </header>
      <div className="noPrint">
        <StatusProgress order={order} />
      </div>

      <section className={styles.sheet}>
        <dl className={styles.info}>
          <div>
            <dt>Клиент</dt>
            <dd>
              {fullName(order.car?.owner)}
              <div className="muted">{order.car?.owner && formatPhone(order.car.owner.phone)}</div>
            </dd>
          </div>
          <div>
            <dt>Автомобиль</dt>
            <dd>
              <CarLabel car={order.car} />
              {order.car?.vin && <div className="muted">VIN {order.car.vin}</div>}
              {order.mileage !== null && (
                <div className="muted">Пробег {order.mileage.toLocaleString('ru-RU')} км</div>
              )}
            </dd>
          </div>
          <div>
            <dt>Мастер</dt>
            <dd>{fullName(order.master)}</dd>
          </div>
          <div>
            <dt>Принят</dt>
            <dd>
              {formatDateTime(order.created_at)}
              <div className="muted">{fullName(order.author)}</div>
              {order.booking && <div className="muted">По заявке от {formatDate(order.booking.created_at)}</div>}
              {order.closed_at && <div>Выдан: {formatDateTime(order.closed_at)}</div>}
            </dd>
          </div>
          <div className={styles.wide}>
            <dt>Описание проблемы</dt>
            <dd>{order.complaint}</dd>
          </div>
          {order.diagnosis && (
            <div className={styles.wide}>
              <dt>Заключение мастера</dt>
              <dd>{order.diagnosis}</dd>
            </div>
          )}
          {order.cancel_reason && (
            <div className={styles.wide}>
              <dt>Причина отмены</dt>
              <dd className="error">{order.cancel_reason}</dd>
            </div>
          )}
        </dl>
      </section>

      {transitions.length > 0 && (
        <div className="actions">
          {transitions.map((to) => (
            <button
              key={to}
              type="button"
              className={to === 'cancelled' ? 'danger' : undefined}
              disabled={busy}
              onClick={() => changeStatus(to)}
            >
              {actionLabel(to, user.role)}
            </button>
          ))}
        </div>
      )}
      {order.status === 'diagnostics' && user.role === 'master' && itemsCount === 0 && (
        <p className="muted noPrint">Добавьте хотя бы одну работу или запчасть, чтобы отправить заказ на согласование.</p>
      )}
      {order.status === 'approval' && user.role === 'client' && (
        <p className="card noPrint">Проверьте заключение мастера, состав работ и стоимость, затем подтвердите ремонт или откажитесь.</p>
      )}
      {order.actions?.canEditItems && (
        <DiagnosisForm
          key={order.diagnosis ?? ''}
          initial={order.diagnosis}
          busy={busy}
          onSave={(text) => update(() => ordersApi.setDiagnosis(id, text), 'Заключение сохранено')}
        />
      )}

      <OrderItems order={order} busy={busy} onUpdate={update} />

      <p className={styles.total}>
        Итого: <strong>{formatPrice(order.total)}</strong>
      </p>

      <div className={styles.signatures}>
        <div>Приёмщик: ______________________ / {fullName(order.author)}</div>
        <div>С составом работ и стоимостью согласен: ______________________ / {fullName(order.car?.owner)}</div>
      </div>

      <div className="stack noPrint">
        <OrderPhotos order={order} onChanged={reload} />
        <OrderHistory history={order.history ?? []} />
      </div>
    </div>
  )
}
