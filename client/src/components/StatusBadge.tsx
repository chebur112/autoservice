import { BOOKING_STATUS_LABELS, ORDER_STATUS_LABELS } from '../constants/labels'
import type { BookingStatus, OrderStatus } from '../types'
import styles from './StatusBadge.module.css'

type Props = { kind: 'order'; status: OrderStatus } | { kind: 'booking'; status: BookingStatus }

export function StatusBadge(props: Props) {
  const label =
    props.kind === 'order' ? ORDER_STATUS_LABELS[props.status] : BOOKING_STATUS_LABELS[props.status]
  return <span className={`${styles.badge} ${styles[props.status]}`}>{label}</span>
}
