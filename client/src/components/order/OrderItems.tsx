import { useState, type FormEvent } from 'react'
import { getServices } from '../../api/catalog'
import * as ordersApi from '../../api/orders'
import { getParts } from '../../api/parts'
import { useDebounced } from '../../hooks/useDebounced'
import { useLoad } from '../../hooks/useLoad'
import type { Order } from '../../types'
import { formatPrice } from '../../utils/format'
import { FormField } from '../FormField'

interface Props {
  order: Order
  busy: boolean
  onUpdate: (action: () => Promise<Order>, successText: string) => void
}

export function OrderItems({ order, busy, onUpdate }: Props) {
  const editable = order.actions?.canEditItems ?? false
  const services = order.services ?? []
  const parts = order.parts ?? []

  return (
    <>
      <section className="stack">
        <h2>Работы</h2>
        {services.length === 0 ? (
          <p className="muted">Работы не добавлены</p>
        ) : (
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Услуга</th>
                  <th className="right">Кол-во</th>
                  <th className="right">Цена</th>
                  <th className="right">Сумма</th>
                  {editable && <th />}
                </tr>
              </thead>
              <tbody>
                {services.map((line) => (
                  <tr key={line.id}>
                    <td>{line.service?.name}</td>
                    <td className="right">{line.quantity}</td>
                    <td className="right nowrap">{formatPrice(line.price)}</td>
                    <td className="right nowrap">{formatPrice(Number(line.price) * line.quantity)}</td>
                    {editable && (
                      <td>
                        <button
                          type="button"
                          className="danger"
                          disabled={busy}
                          onClick={() => onUpdate(() => ordersApi.removeOrderService(order.id, line.id), 'Работа удалена')}
                        >
                          Удалить
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {editable && (
          <AddServiceForm
            busy={busy}
            onAdd={(serviceId, qty) =>
              onUpdate(() => ordersApi.addOrderService(order.id, serviceId, qty), 'Работа добавлена')
            }
          />
        )}
      </section>

      <section className="stack">
        <h2>Запчасти</h2>
        {parts.length === 0 ? (
          <p className="muted">Запчасти не добавлены</p>
        ) : (
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Запчасть</th>
                  <th>Артикул</th>
                  <th className="right">Кол-во</th>
                  <th className="right">Цена</th>
                  <th className="right">Сумма</th>
                  {editable && <th />}
                </tr>
              </thead>
              <tbody>
                {parts.map((line) => (
                  <tr key={line.id}>
                    <td>{line.part?.name}</td>
                    <td>{line.part?.article}</td>
                    <td className="right">{line.quantity}</td>
                    <td className="right nowrap">{formatPrice(line.price)}</td>
                    <td className="right nowrap">{formatPrice(Number(line.price) * line.quantity)}</td>
                    {editable && (
                      <td>
                        <button
                          type="button"
                          className="danger"
                          disabled={busy}
                          onClick={() =>
                            onUpdate(
                              () => ordersApi.removeOrderPart(order.id, line.id),
                              'Запчасть удалена, остаток возвращён на склад',
                            )
                          }
                        >
                          Удалить
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {editable && (
          <AddPartForm
            key={order.total}
            busy={busy}
            onAdd={(partId, qty) => onUpdate(() => ordersApi.addOrderPart(order.id, partId, qty), 'Запчасть добавлена')}
          />
        )}
      </section>
    </>
  )
}

function AddServiceForm({ busy, onAdd }: { busy: boolean; onAdd: (serviceId: number, qty: number) => void }) {
  const { data: services } = useLoad(getServices, [])
  const [serviceId, setServiceId] = useState('')
  const [qty, setQty] = useState('1')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (serviceId && Number(qty) >= 1) {
      onAdd(Number(serviceId), Number(qty))
    }
  }

  return (
    <form className="formGrid" onSubmit={submit}>
      <FormField label="Работа">
        <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          <option value="">Выберите</option>
          {services?.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} — {formatPrice(service.price)}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Количество">
        <input type="number" min="1" max="1000" value={qty} onChange={(e) => setQty(e.target.value)} />
      </FormField>
      <button type="submit" disabled={busy || !serviceId}>
        Добавить работу
      </button>
    </form>
  )
}

function AddPartForm({ busy, onAdd }: { busy: boolean; onAdd: (partId: number, qty: number) => void }) {
  const [search, setSearch] = useState('')
  const query = useDebounced(search.trim())
  const { data } = useLoad(() => getParts({ inStock: true, search: query || undefined, limit: 20 }), [query])
  const [partId, setPartId] = useState('')
  const [qty, setQty] = useState('1')
  const selected = data?.items.find((part) => String(part.id) === partId)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (partId && Number(qty) >= 1) {
      onAdd(Number(partId), Number(qty))
    }
  }

  return (
    <form className="formGrid" onSubmit={submit}>
      <FormField label="Поиск по названию или артикулу">
        <input value={search} onChange={(e) => setSearch(e.target.value)} />
      </FormField>
      <FormField label={data && data.total > data.items.length ? `Запчасть (первые ${data.items.length} из ${data.total})` : 'Запчасть в наличии'}>
        <select value={partId} onChange={(e) => setPartId(e.target.value)}>
          <option value="">{data?.items.length === 0 ? 'Ничего не найдено' : 'Выберите'}</option>
          {data?.items.map((part) => (
            <option key={part.id} value={part.id}>
              {part.name} ({part.article}) — {formatPrice(part.price)}, остаток {part.count}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label={selected ? `Количество (доступно ${selected.count})` : 'Количество'}>
        <input type="number" min="1" max={selected?.count} value={qty} onChange={(e) => setQty(e.target.value)} />
      </FormField>
      <button type="submit" disabled={busy || !partId}>
        Добавить запчасть
      </button>
    </form>
  )
}
