import { useState, type FormEvent } from 'react'
import { createService, deleteService, getServices, updateService } from '../api/catalog'
import { useConfirm } from '../components/confirm/ConfirmContext'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import type { ServiceItem } from '../types'
import { formatPrice } from '../utils/format'

const EMPTY = { name: '', price: '', normHours: '' }

export function AdminServicesPage() {
  const { data, loading, error, reload } = useLoad(getServices, [])
  const { busy, run } = useAction()
  const confirm = useConfirm()
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState<number | null>(null)
  const [formError, setFormError] = useState('')

  function edit(service: ServiceItem) {
    setEditId(service.id)
    setForm({ name: service.name, price: service.price, normHours: service.norm_hours ?? '' })
  }

  function cancel() {
    setEditId(null)
    setForm(EMPTY)
    setFormError('')
  }

  async function act(action: () => Promise<unknown>, text: string) {
    if (await run(action, text)) {
      reload()
      return true
    }
    return false
  }

  async function remove(id: number, name: string) {
    const answer = await confirm({
      title: `Удалить услугу «${name}»?`,
      message: 'Если услуга уже есть в заказах, удалить её нельзя — снимите отметку «Активна».',
      confirmLabel: 'Удалить',
      danger: true,
    })
    if (answer !== null) {
      await act(() => deleteService(id), 'Услуга удалена')
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const price = Number(form.price)
    if (!form.name.trim() || !form.price || price < 0) {
      setFormError('Укажите название и неотрицательную цену')
      return
    }
    setFormError('')
    const body = {
      name: form.name.trim(),
      price,
      norm_hours: form.normHours ? Number(form.normHours) : undefined,
    }
    const ok = await act(
      () => (editId ? updateService(editId, body) : createService(body)),
      editId ? 'Услуга обновлена' : 'Услуга создана',
    )
    if (ok) {
      cancel()
    }
  }

  return (
    <div className="stack">
      <h1>Прайс на услуги</h1>
      <form className="card formGrid" onSubmit={submit} noValidate>
        <FormField label="Название">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </FormField>
        <FormField label="Цена, ₽">
          <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </FormField>
        <FormField label="Нормо-часы">
          <input
            type="number"
            min="0"
            step="0.1"
            value={form.normHours}
            onChange={(e) => setForm({ ...form, normHours: e.target.value })}
          />
        </FormField>
        <div className="actions">
          <button type="submit" disabled={busy}>
            {editId ? 'Сохранить' : 'Добавить'}
          </button>
          {editId && (
            <button type="button" className="secondary" onClick={cancel}>
              Отмена
            </button>
          )}
        </div>
        {formError && <p className="error">{formError}</p>}
      </form>

      <LoadState loading={loading} error={error} empty={data?.length === 0} />
      {data && data.length > 0 && (
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Услуга</th>
                <th className="right">Нормо-часы</th>
                <th className="right">Цена</th>
                <th>Активна</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.map((service) => (
                <tr key={service.id}>
                  <td>{service.name}</td>
                  <td className="right">{service.norm_hours ?? '—'}</td>
                  <td className="right nowrap">{formatPrice(service.price)}</td>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Услуга «${service.name}» активна`}
                      checked={service.is_active}
                      disabled={busy}
                      onChange={(e) =>
                        act(
                          () => updateService(service.id, { is_active: e.target.checked }),
                          e.target.checked ? 'Услуга показана в прайсе' : 'Услуга скрыта из прайса',
                        )
                      }
                    />
                  </td>
                  <td>
                    <div className="actions">
                      <button type="button" className="secondary" onClick={() => edit(service)}>
                        Изменить
                      </button>
                      <button
                        type="button"
                        className="danger"
                        disabled={busy}
                        onClick={() =>
                          remove(service.id, service.name)
                        }
                      >
                        Удалить
                      </button>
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
