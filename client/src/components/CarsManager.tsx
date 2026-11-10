import { useId, useState, type FormEvent } from 'react'
import { createCar, deleteCar, getCars, updateCar } from '../api/cars'
import { CAR_BRANDS, modelsOf } from '../constants/carModels'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import { useAppSelector } from '../store'
import type { Car } from '../types'
import { fullName } from '../utils/format'
import { useConfirm } from './confirm/ConfirmContext'
import { FormField } from './FormField'
import { LoadState } from './LoadState'
import { PlateNumber } from './PlateNumber'

const EMPTY = { brand: '', model: '', year: '', plate: '', vin: '' }
const MAX_YEAR = new Date().getFullYear() + 1

interface Props {
  userId?: number
  canAdd: boolean
}

export function CarsManager({ userId, canAdd }: Props) {
  const user = useAppSelector((state) => state.auth.user)!
  const isClient = user.role === 'client'
  const { data: cars, loading, error, reload } = useLoad(() => getCars(userId), [userId])
  const { busy, run } = useAction()
  const confirm = useConfirm()
  const [form, setForm] = useState(EMPTY)
  const listId = useId()
  const [editId, setEditId] = useState<number | null>(null)
  const [formError, setFormError] = useState('')

  function startEdit(car: Car) {
    setEditId(car.id)
    setForm({ brand: car.brand, model: car.model, year: String(car.year), plate: car.plate, vin: car.vin ?? '' })
    setFormError('')
  }

  function cancelEdit() {
    setEditId(null)
    setForm(EMPTY)
    setFormError('')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const year = Number(form.year)
    if (!form.brand.trim() || !form.model.trim() || !form.plate.trim()) {
      setFormError('Заполните марку, модель и госномер')
      return
    }
    if (!Number.isInteger(year) || year < 1900 || year > MAX_YEAR) {
      setFormError(`Год выпуска — от 1900 до ${MAX_YEAR}`)
      return
    }
    if (form.vin && !/^[A-HJ-NPR-Z0-9]{17}$/i.test(form.vin)) {
      setFormError('VIN — 17 латинских букв и цифр (без I, O, Q)')
      return
    }
    setFormError('')
    const data = {
      brand: form.brand.trim(),
      model: form.model.trim(),
      year,
      plate: form.plate.trim().toUpperCase(),
      vin: form.vin.trim() || undefined,
    }
    const ok = await run(
      () => (editId ? updateCar(editId, data) : createCar({ ...data, userId })),
      editId ? 'Автомобиль обновлён' : 'Автомобиль добавлен',
    )
    if (ok) {
      cancelEdit()
      reload()
    }
  }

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
      {(canAdd || editId) && (
        <form className="card formGrid" onSubmit={submit} noValidate>
          <FormField label="Марка">
            <input
              list={`${listId}-brands`}
              autoComplete="off"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
            <datalist id={`${listId}-brands`}>
              {CAR_BRANDS.map((brand) => (
                <option key={brand} value={brand} />
              ))}
            </datalist>
          </FormField>
          <FormField label="Модель">
            <input
              list={`${listId}-models`}
              autoComplete="off"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
            />
            <datalist id={`${listId}-models`}>
              {modelsOf(form.brand).map((model) => (
                <option key={model} value={model} />
              ))}
            </datalist>
          </FormField>
          <FormField label="Год выпуска">
            <input
              type="number"
              min="1900"
              max={MAX_YEAR}
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            />
          </FormField>
          <FormField label="Госномер">
            <input value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} />
          </FormField>
          <FormField label="VIN (необязательно)">
            <input value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} />
          </FormField>
          <div className="actions">
            <button type="submit" disabled={busy}>
              {editId ? 'Сохранить' : 'Добавить'}
            </button>
            {editId && (
              <button type="button" className="secondary" onClick={cancelEdit}>
                Отмена
              </button>
            )}
          </div>
          {formError && <p className="error">{formError}</p>}
        </form>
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
                {!isClient && !userId && <th>Владелец</th>}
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
                  {!isClient && !userId && <td>{fullName(car.owner)}</td>}
                  <td>
                    <div className="actions">
                      <button type="button" className="secondary" disabled={busy} onClick={() => startEdit(car)}>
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
