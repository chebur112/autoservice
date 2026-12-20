import type { OrderStatus, Role } from '../types'

const ACTION_LABELS: Record<OrderStatus, string> = {
  accepted: 'Принять',
  diagnostics: 'Начать диагностику',
  approval: 'Отправить на согласование',
  in_work: 'Подтвердить стоимость',
  ready: 'Работы завершены',
  issued: 'Выдать автомобиль',
  cancelled: 'Отменить заказ',
}

export function actionLabel(to: OrderStatus, role: Role) {
  return to === 'cancelled' && role === 'client' ? 'Отказаться от ремонта' : ACTION_LABELS[to]
}
