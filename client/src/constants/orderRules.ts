import type { Order, OrderStatus, User } from '../types'

export interface OrderAction {
  to: OrderStatus
  label: string
  danger?: boolean
}

function access(order: Order, user: User) {
  return {
    staff: user.role === 'receptionist' || user.role === 'admin',
    owner: user.role === 'client' && order.car?.user_id === user.id,
    master: user.role === 'master' && order.master_id === user.id,
    hasItems: (order.services?.length ?? 0) + (order.parts?.length ?? 0) > 0,
  }
}

export function getOrderActions(order: Order, user: User): OrderAction[] {
  const { staff, owner, master, hasItems } = access(order, user)
  const cancel: OrderAction = { to: 'cancelled', label: 'Отменить заказ', danger: true }

  switch (order.status) {
    case 'accepted':
      return [
        ...(master ? [{ to: 'diagnostics' as const, label: 'Начать диагностику' }] : []),
        ...(staff ? [cancel] : []),
      ]
    case 'diagnostics':
      return [
        ...(master && hasItems ? [{ to: 'approval' as const, label: 'Отправить на согласование' }] : []),
        ...(staff ? [cancel] : []),
      ]
    case 'approval':
      if (owner) {
        return [
          { to: 'in_work', label: 'Подтвердить стоимость' },
          { to: 'cancelled', label: 'Отказаться', danger: true },
        ]
      }
      return staff ? [cancel] : []
    case 'in_work':
      return master ? [{ to: 'ready', label: 'Работы завершены' }] : []
    case 'ready':
      return staff ? [{ to: 'issued', label: 'Выдать автомобиль' }] : []
    default:
      return []
  }
}

export function canEditItems(order: Order, user: User) {
  const { staff, master } = access(order, user)
  return order.status === 'diagnostics' && (staff || master)
}

export function canUploadPhoto(order: Order, user: User) {
  return order.status === 'diagnostics' && access(order, user).master
}

export function canDeletePhoto(order: Order, user: User) {
  const { staff, master } = access(order, user)
  return staff || master
}
