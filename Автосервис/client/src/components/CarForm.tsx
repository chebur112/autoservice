import { useId, useState, type ChangeEvent, type FormEvent } from 'react'
import { createCar, updateCar } from '../api/cars'
import { CAR_BRANDS, modelsOf } from '../constants/carModels'
import { useAction } from '../hooks/useAction'
import type { Car } from '../types'
import { FormField } from './FormField'

const EMPTY = { brand: '', model: '', year: '', plate: '', vin: '' }
const MAX_YEAR = new Date().getFullYear() + 1
const PLATE_LETTERS = 'АВЕКМНОРСТУХ'
const LATIN_PLATE_LETTERS = 'ABEKMHOPCTYX'
const PLATE = new RegExp(`^[${PLATE_LETTERS}]\\d{3}[${PLATE_LETTERS}]{2}\\d{2,3}$`)
const PLATE_PREFIX = new RegExp(`^(?:[${PLATE_LETTERS}](?:\\d{0,3}|\\d{3}[${PLATE_LETTERS}](?:[${PLATE_LETTERS}]\\d{0,3})?))?$`)
const PLATE_WITH_GAPS = new RegExp(`^[${PLATE_LETTERS}]?\\d{0,3}[${PLATE_LETTERS}]{0,2}\\d{0,3}$`)
const PLATE_ERROR = 'Введите госномер в формате А123ВС38 или А123ВС138'

function normalizePlate(value: string) {
  return value
    .replace(/[\s-]+/g, '')
    .toUpperCase()
    .replace(/[ABEKMHOPCTYX]/g, (letter) => PLATE_LETTERS[LATIN_PLATE_LETTERS.indexOf(letter)])
}

interface Props {
  car?: Car
  userId?: number
  onSaved: (car: Car) => void
  onCancel?: () => void
}

export function CarForm({ car, userId, onSaved, onCancel }: Props) {
  const { busy, run } = useAction()
  const listId = useId()
  const [form, setForm] = useState(
    car ? { brand: car.brand, model: car.model, year: String(car.year), plate: car.plate, vin: car.vin ?? '' } : EMPTY,
  )
  const [formError, setFormError] = useState('')
  const [plateError, setPlateError] = useState('')

  function changePlate(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const plate = normalizePlate(input.value)
    const deleting = (event.nativeEvent as InputEvent).inputType?.startsWith('delete')
    // A deletion in the middle can leave gaps that the user fills on subsequent edits.
    const fillingGap = !PLATE_PREFIX.test(form.plate) && PLATE_WITH_GAPS.test(plate)
    if (!PLATE_PREFIX.test(plate) && !deleting && !fillingGap) {
      setPlateError(PLATE_ERROR)
      return
    }
    if (plate !== input.value) {
      const caret = normalizePlate(input.value.slice(0, input.selectionStart ?? input.value.length)).length
      input.value = plate
      input.setSelectionRange(caret, caret)
    }
    setForm({ ...form, plate })
    setPlateError('')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const plateChanged = form.plate !== car?.plate
    if (plateChanged && !PLATE.test(form.plate)) {
      setPlateError(PLATE_ERROR)
      return
    }
    setPlateError('')
    const year = Number(form.year)
    if (!form.brand.trim() || !form.model.trim()) {
      setFormError('Заполните марку и модель')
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
      vin: form.vin.trim() || undefined,
    }
    const result: { car?: Car } = {}
    const ok = await run(
      async () => {
        result.car = await (car
          ? updateCar(car.id, { ...data, plate: plateChanged ? form.plate : undefined })
          : createCar({ ...data, plate: form.plate, userId }))
      },
      car ? 'Автомобиль обновлён' : 'Автомобиль добавлен',
    )
    if (ok && result.car) {
      setForm(EMPTY)
      onSaved(result.car)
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
      <FormField label="Госномер" error={plateError}>
        <input
          autoComplete="off"
          spellCheck={false}
          required
          aria-invalid={Boolean(plateError)}
          placeholder="А123ВС38"
          value={form.plate}
          onChange={changePlate}
        />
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
