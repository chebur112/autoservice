import { ORDER_FLOW, ORDER_STATUS_LABELS } from '../constants/labels'
import type { Order } from '../types'
import styles from './StatusProgress.module.css'

export function StatusProgress({ order }: { order: Order }) {
  const reached = Math.max(
    ...(order.history ?? []).map((item) => ORDER_FLOW.indexOf(item.status)),
    ORDER_FLOW.indexOf(order.status),
  )
  const cancelled = order.status === 'cancelled'

  return (
    <ol className={`${styles.progress} ${cancelled ? styles.cancelled : ''}`}>
      {ORDER_FLOW.map((status, index) => (
        <li
          key={status}
          className={index <= reached ? styles.done : undefined}
          aria-current={status === order.status ? 'step' : undefined}
        >
          {ORDER_STATUS_LABELS[status]}
        </li>
      ))}
    </ol>
  )
}
