import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { getServices } from '../api/catalog'
import * as ordersApi from '../api/orders'
import { getParts } from '../api/parts'
import { CarLabel } from '../components/CarLabel'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { StatusBadge } from '../components/StatusBadge'
import { StatusProgress } from '../components/StatusProgress'
import { useNotice } from '../components/notice/NoticeContext'
import { ORDER_STATUS_LABELS } from '../constants/labels'
import { canDeletePhoto, canEditItems, canUploadPhoto, getOrderActions, type OrderAction } from '../constants/orderRules'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import { useAppSelector } from '../store'
import type { Order } from '../types'
import { formatDateTime, formatPhone, formatPrice, fullName } from '../utils/format'
import styles from './OrderPage.module.css'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export function OrderPage() {
  const id = Number(useParams().id)
  const user = useAppSelector((state) => state.auth.user)!
  const { data: order, setData: setOrder, loading, error, reload } = useLoad(() => ordersApi.getOrder(id), [id])
  const { busy, run } = useAction()

  if (!order) {
    return <LoadState loading={loading} error={error} />
  }

  const actions = getOrderActions(order, user)
  const editable = canEditItems(order, user)
  const services = order.services ?? []
  const parts = order.parts ?? []

  async function update(action: () => Promise<Order>, text: string) {
    await run(async () => setOrder(await action()), text)
  }

  function changeStatus(action: OrderAction) {
    if (action.danger && !window.confirm(`${action.label}? Действие нельзя отменить.`)) {
      return
    }
    void update(() => ordersApi.changeOrderStatus(id, action.to), `Статус: ${ORDER_STATUS_LABELS[action.to]}`)
  }

  return (
    <div className="stack">
      <header className={styles.sheetHead}>
        <div>
          <div className={styles.kicker}>Заказ-наряд</div>
          <h1 className={styles.number}>№ {String(order.id).padStart(6, '0')}</h1>
        </div>
        <StatusBadge kind="order" status={order.status} />
      </header>
      <StatusProgress order={order} />

      <section className={styles.sheet}>
        <dl className={styles.info}>
          <div>
            <dt>Клиент</dt>
            <dd>
              {fullName(order.car?.owner)}
              <div className="muted">{order.car?.owner && formatPhone(order.car.owner.phone)}</div>
            </dd>
          </div>
          <div>
            <dt>Автомобиль</dt>
            <dd>
              <CarLabel car={order.car} />
              {order.car?.vin && <div className="muted mono">VIN {order.car.vin}</div>}
            </dd>
          </div>
          <div>
            <dt>Мастер</dt>
            <dd>{fullName(order.master)}</dd>
          </div>
          <div>
            <dt>Принят</dt>
            <dd>
              {formatDateTime(order.created_at)}
              <div className="muted">{fullName(order.author)}</div>
              {order.closed_at && <div>Выдан: {formatDateTime(order.closed_at)}</div>}
            </dd>
          </div>
          <div className={styles.wide}>
            <dt>Описание проблемы</dt>
            <dd>{order.complaint}</dd>
          </div>
        </dl>
      </section>

      {actions.length > 0 && (
        <div className="actions">
          {actions.map((action) => (
            <button
              key={action.to}
              type="button"
              className={action.danger ? 'danger' : undefined}
              disabled={busy}
              onClick={() => changeStatus(action)}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
      {order.status === 'diagnostics' && user.role === 'master' && services.length + parts.length === 0 && (
        <p className="muted">Добавьте хотя бы одну услугу или запчасть, чтобы отправить заказ на согласование.</p>
      )}
      {order.status === 'approval' && user.role === 'client' && (
        <p className="card">Проверьте состав работ и стоимость, затем подтвердите или откажитесь от ремонта.</p>
      )}

      <section className="stack">
        <h2>Услуги</h2>
        {services.length === 0 ? (
          <p className="muted">Услуги не добавлены</p>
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
                          onClick={() => update(() => ordersApi.removeOrderService(id, line.id), 'Услуга удалена')}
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
        {editable && <AddServiceForm busy={busy} onAdd={(serviceId, qty) => update(() => ordersApi.addOrderService(id, serviceId, qty), 'Услуга добавлена')} />}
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
                            update(() => ordersApi.removeOrderPart(id, line.id), 'Запчасть удалена, остаток возвращён')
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
        {editable && <AddPartForm key={order.total} busy={busy} onAdd={(partId, qty) => update(() => ordersApi.addOrderPart(id, partId, qty), 'Запчасть добавлена')} />}
      </section>

      <p className={styles.total}>
        Итого: <strong>{formatPrice(order.total)}</strong>
      </p>

      <Photos order={order} canUpload={canUploadPhoto(order, user)} canDelete={canDeletePhoto(order, user)} onChanged={reload} />

      <section className="stack">
        <h2>История статусов</h2>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Когда</th>
                <th>Статус</th>
                <th>Кто изменил</th>
              </tr>
            </thead>
            <tbody>
              {order.history?.map((item) => (
                <tr key={item.id}>
                  <td className="nowrap">{formatDateTime(item.changed_at)}</td>
                  <td>
                    <StatusBadge kind="order" status={item.status} />
                  </td>
                  <td>{fullName(item.author)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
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
      <FormField label="Услуга">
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
        Добавить услугу
      </button>
    </form>
  )
}

function AddPartForm({ busy, onAdd }: { busy: boolean; onAdd: (partId: number, qty: number) => void }) {
  const { data } = useLoad(() => getParts({ inStock: true, limit: 50 }), [])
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
      <FormField label="Запчасть (только в наличии)">
        <select value={partId} onChange={(e) => setPartId(e.target.value)}>
          <option value="">Выберите</option>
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

interface PhotosProps {
  order: Order
  canUpload: boolean
  canDelete: boolean
  onChanged: () => void
}

function Photos({ order, canUpload, canDelete, onChanged }: PhotosProps) {
  const notice = useNotice()
  const { busy, run } = useAction()
  const photos = order.photos ?? []

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) {
      notice.error('Нужно изображение JPEG, PNG или WebP размером до 5 МБ')
      return
    }
    if (await run(() => ordersApi.uploadOrderPhoto(order.id, file), 'Фото загружено')) {
      onChanged()
    }
  }

  async function remove(photoId: number) {
    if (window.confirm('Удалить фото?') && (await run(() => ordersApi.deleteOrderPhoto(order.id, photoId), 'Фото удалено'))) {
      onChanged()
    }
  }

  if (photos.length === 0 && !canUpload) {
    return null
  }

  return (
    <section className="stack">
      <h2>Фото повреждений</h2>
      {canUpload && (
        <FormField label="Загрузить фото (JPEG, PNG, WebP до 5 МБ)">
          <input type="file" accept={IMAGE_TYPES.join(',')} disabled={busy} onChange={upload} />
        </FormField>
      )}
      {photos.length === 0 && <p className="muted">Фото пока нет</p>}
      <div className={styles.photos}>
        {photos.map((photo) => (
          <figure key={photo.id} className={styles.photo}>
            <a href={photo.url} target="_blank" rel="noreferrer">
              <img src={photo.url} alt={`Фото повреждения от ${formatDateTime(photo.uploaded_at)}`} />
            </a>
            <figcaption className="muted">{formatDateTime(photo.uploaded_at)}</figcaption>
            {canDelete && (
              <button type="button" className="danger" disabled={busy} onClick={() => remove(photo.id)}>
                Удалить
              </button>
            )}
          </figure>
        ))}
      </div>
    </section>
  )
}
