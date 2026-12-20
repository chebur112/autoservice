import { useState, type FormEvent } from 'react'
import { createPart, updatePart } from '../api/parts'
import { useAction } from '../hooks/useAction'
import type { Part } from '../types'
import { FormField } from './FormField'

const EMPTY = { name: '', article: '', price: '', count: '0' }

interface Props {
  part?: Part
  onSaved: () => void
  onCancel?: () => void
}

export function PartForm({ part, onSaved, onCancel }: Props) {
  const { busy, run } = useAction()
  const [form, setForm] = useState(
    part ? { name: part.name, article: part.article, price: part.price, count: String(part.count) } : EMPTY,
  )
  const [formError, setFormError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    const price = Number(form.price)
    const count = Number(form.count)
    if (!form.name.trim() || !form.article.trim() || !form.price || price < 0) {
      setFormError('Укажите название, артикул и неотрицательную цену')
      return
    }
    if (!Number.isInteger(count) || count < 0) {
      setFormError('Остаток — целое число не меньше 0')
      return
    }
    setFormError('')
    const body = { name: form.name.trim(), article: form.article.trim(), price, count }
    const ok = await run(
      () => (part ? updatePart(part.id, body) : createPart(body)),
      part ? 'Запчасть обновлена' : 'Запчасть создана',
    )
    if (ok) {
      setForm(EMPTY)
      onSaved()
    }
  }

  return (
    <form className="card formGrid" onSubmit={submit} noValidate>
      <FormField label="Название">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </FormField>
      <FormField label="Артикул">
        <input value={form.article} onChange={(e) => setForm({ ...form, article: e.target.value })} />
      </FormField>
      <FormField label="Цена, ₽">
        <input
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
        />
      </FormField>
      <FormField label="Остаток, шт.">
        <input type="number" min="0" value={form.count} onChange={(e) => setForm({ ...form, count: e.target.value })} />
      </FormField>
      <div className="actions">
        <button type="submit" disabled={busy}>
          {part ? 'Сохранить' : 'Добавить'}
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
