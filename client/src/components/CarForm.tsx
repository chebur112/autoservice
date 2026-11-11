import { useId, useState, type FormEvent } from 'react'
import { createCar, updateCar } from '../api/cars'
import { CAR_BRANDS, modelsOf } from '../constants/carModels'
import { useAction } from '../hooks/useAction'
import type { Car } from '../types'
import { FormField } from './FormField'

const EMPTY = { brand: '', model: '', year: '', plate: '', vin: '' }
const MAX_YEAR = new Date().getFullYear() + 1

interface Props {
  car?: Car
  userId?: number
  onSaved: () => void
  onCancel?: () => void
}

export function CarForm({ car, userId, onSaved, onCancel }: Props) {
  const { busy, run } = useAction()
  const listId = useId()
  const [form, setForm] = useState(
    car ? { brand: car.brand, model: car.model, year: String(car.year), plate: car.plate, vin: car.vin ?? '' } : EMPTY,
  )
  const [formError, setFormError] = useState('')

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
      () => (car ? updateCar(car.id, data) : createCar({ ...data, userId })),
      car ? 'Автомобиль обновлён' : 'Автомобиль добавлен',
    )
    if (ok) {
      setForm(EMPTY)
      onSaved()
    }
  }

  return (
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
          {car ? 'Сохранить' : 'Добавить'}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Отмена
          </button>
        )}
      </div>
      {formError && <p className="error">{formError}</p>}
    </form>
  )
}
