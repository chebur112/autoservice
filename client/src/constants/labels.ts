import type { BookingStatus, OrderStatus, Role } from '../types'

export const ROLE_LABELS: Record<Role, string> = {
  client: 'Клиент',
  receptionist: 'Приёмщик',
  master: 'Мастер',
  admin: 'Администратор',
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  accepted: 'Принят',
  diagnostics: 'Диагностика',
  approval: 'Согласование',
  in_work: 'В работе',
  ready: 'Готов',
  issued: 'Выдан',
  cancelled: 'Отменён',
}

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Ожидает',
  confirmed: 'Подтверждена',
  rejected: 'Отклонена',
  cancelled: 'Отменена',
}

export const ORDER_FLOW: OrderStatus[] = [
  'accepted',
  'diagnostics',
  'approval',
  'in_work',
  'ready',
  'issued',
]

export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  'accepted',
  'diagnostics',
  'approval',
  'in_work',
  'ready',
]
