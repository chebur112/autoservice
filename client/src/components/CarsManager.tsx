import { useState } from 'react'
import { deleteCar, getCars } from '../api/cars'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import { useAppSelector } from '../store'
import type { Car } from '../types'
import { CarForm } from './CarForm'
import { useConfirm } from './confirm/ConfirmContext'
import { LoadState } from './LoadState'
import { PlateNumber } from './PlateNumber'

interface Props {
  userId?: number
  canAdd: boolean
}

export function CarsManager({ userId, canAdd }: Props) {
  const user = useAppSelector((state) => state.auth.user)!
  const { data: cars, loading, error, reload } = useLoad(() => getCars(userId), [userId])
  const { busy, run } = useAction()
  const confirm = useConfirm()
  const [editing, setEditing] = useState<Car | null>(null)

  async function remove(car: Car) {
    const answer = await confirm({
      title: 'Удалить автомобиль?',
      message: `${car.brand} ${car.model}, ${car.plate}. Действие нельзя отменить.`,
      confirmLabel: 'Удалить',
      danger: true,
    })
    if (answer === null) {
      return
    }
    if (await run(() => deleteCar(car.id), 'Автомобиль удалён')) {
      reload()
    }
  }

  const canDelete = (car: Car) => user.role === 'admin' || car.user_id === user.id

  return (
    <div className="stack">
      {(canAdd || editing) && (
        <CarForm
          key={editing?.id ?? 'new'}
          car={editing ?? undefined}
          userId={userId}
          onCancel={editing ? () => setEditing(null) : undefined}
          onSaved={() => {
            setEditing(null)
            reload()
          }}
        />
      )}

      <LoadState loading={loading} error={error} empty={cars?.length === 0} emptyText="Автомобилей пока нет" />
      {cars && cars.length > 0 && (
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Автомобиль</th>
                <th>Год</th>
                <th>Госномер</th>
                <th>VIN</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car.id}>
                  <td>
                    {car.brand} {car.model}
                  </td>
                  <td>{car.year}</td>
                  <td>
                    <PlateNumber plate={car.plate} />
                  </td>
                  <td>{car.vin ?? '—'}</td>
                  <td>
                    <div className="actions">
                      <button type="button" className="secondary" disabled={busy} onClick={() => setEditing(car)}>
                        Изменить
                      </button>
                      {canDelete(car) && (
                        <button type="button" className="danger" disabled={busy} onClick={() => remove(car)}>
                          Удалить
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
