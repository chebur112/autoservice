import { deleteCar } from '../api/cars'
import { useConfirm } from '../components/confirm/ConfirmContext'
import type { Car } from '../types'
import { useAction } from './useAction'

export function useRemoveCar() {
  const { busy, run } = useAction()
  const confirm = useConfirm()

  async function removeCar(car: Car) {
    const answer = await confirm({
      title: 'Удалить автомобиль?',
      message: `${car.brand} ${car.model}, ${car.plate}. Действие нельзя отменить.`,
      confirmLabel: 'Удалить',
      danger: true,
    })
    return answer !== null && run(() => deleteCar(car.id), 'Автомобиль удалён')
  }

  return { busy, removeCar }
}
