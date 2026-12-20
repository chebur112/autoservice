import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCars } from '../api/cars'
import { getOrders } from '../api/orders'
import { CarForm } from '../components/CarForm'
import { Icon } from '../components/Icon'
import { LoadState } from '../components/LoadState'
import { Pagination } from '../components/Pagination'
import { PlateNumber } from '../components/PlateNumber'
import { StatusBadge } from '../components/StatusBadge'
import { WeekBooking } from '../components/WeekBooking'
import { useLoad } from '../hooks/useLoad'
import { useRemoveCar } from '../hooks/useRemoveCar'
import type { Car } from '../types'
import { formatDate } from '../utils/format'
import styles from './CarsPage.module.css'

const TABS = [
  { key: 'booking', label: 'Записаться' },
  { key: 'repair', label: 'Текущий ремонт' },
  { key: 'history', label: 'История' },
] as const

const PHOTOS: Record<string, { src: string; side?: 'left' | 'right' }> = {
  'skoda octavia': { src: '/garage-cars.webp', side: 'left' },
  'kia rio': { src: '/garage-cars.webp', side: 'right' },
  'toyota camry': { src: '/garage-camry.webp' },
  'lada vesta': { src: '/garage-vesta.webp' },
  'hyundai solaris': { src: '/garage-solaris.webp' },
}

const plural = new Intl.PluralRules('ru')
const CAR_WORDS: Record<string, string> = { one: 'автомобиль', few: 'автомобиля' }

function VehiclePhoto({ car }: { car: Car }) {
  const photo = PHOTOS[`${car.brand.trim()} ${car.model.trim()}`.toLowerCase()]
  if (!photo) {
    return <span className={styles.carPlaceholder}><Icon name="car" size={42} /></span>
  }
  return (
    <span className={`${styles.carPhoto} ${photo.side ? styles[photo.side] : ''}`}>
      <img src={photo.src} alt="" decoding="async" />
    </span>
  )
}

function VehicleOrders({ carId, active }: { carId: number; active: boolean }) {
  const [page, setPage] = useState(1)
  const { data, loading, error } = useLoad(() => getOrders({ carId, active: active || undefined, page }), [carId, active, page])

  return (
    <section className={styles.orders} aria-label={active ? 'Текущий ремонт' : 'История ремонта'}>
      <LoadState
        loading={loading}
        error={error}
        empty={data?.items.length === 0}
        emptyText={active ? 'У автомобиля нет активных ремонтов' : 'Для автомобиля ещё нет заказов'}
      />
      {!loading && !error && data && (
        <>
          <ul className={styles.orderList}>
            {data.items.map((order) => (
              <li key={order.id}>
                <Link to={`/orders/${order.id}`}>Заказ № {order.id}</Link>
                <span>{order.complaint}</span>
                <time dateTime={order.created_at}>{formatDate(order.created_at)}</time>
                <StatusBadge kind="order" status={order.status} />
              </li>
            ))}
          </ul>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </section>
  )
}

export function CarsPage() {
  const { data: cars, setData, loading, error } = useLoad(() => getCars(), [])
  const { busy, removeCar } = useRemoveCar()
  const [selectedId, setSelectedId] = useState<number>()
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('booking')
  const [editor, setEditor] = useState<'new' | Car | null>(null)
  const selected = cars?.find((car) => car.id === selectedId) ?? cars?.[0]
  const count = cars?.length ?? 0
  const vehicleWord = CAR_WORDS[plural.select(count)] ?? 'автомобилей'

  function save(car: Car) {
    setData((list) => list?.some((item) => item.id === car.id)
      ? list.map((item) => item.id === car.id ? car : item)
      : [...(list ?? []), car])
    setSelectedId(car.id)
    setEditor(null)
  }

  async function removeSelected() {
    if (selected && await removeCar(selected)) {
      setData((list) => list?.filter((car) => car.id !== selected.id) ?? [])
      setEditor(null)
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1>Мой гараж</h1>
        {cars && <p>{count} {vehicleWord}</p>}
      </header>

      <LoadState loading={loading} error={error} empty={cars?.length === 0} emptyText="Добавьте автомобиль, чтобы записаться на ремонт." />

      {!loading && !error && (
        <div className={styles.vehicles} role="group" aria-label="Мои автомобили">
          {cars?.map((car) => (
            <button
              key={car.id}
              type="button"
              className={`secondary ${styles.vehicle}`}
              aria-pressed={selected?.id === car.id}
              onClick={() => {
                setSelectedId(car.id)
                setEditor(null)
              }}
            >
              <span>
                <strong className={styles.model}>{car.brand} {car.model}</strong>
                <PlateNumber plate={car.plate} />
                {selected?.id === car.id && <span className={styles.chosen}>Выбран автомобиль</span>}
              </span>
              <VehiclePhoto car={car} />
            </button>
          ))}
          <button type="button" className={`secondary ${styles.add}`} aria-expanded={editor === 'new'} onClick={() => setEditor('new')}>
            <span aria-hidden="true">+</span> Добавить автомобиль
          </button>
        </div>
      )}

      {editor && (
        <section aria-labelledby="car-form-title">
          <h2 id="car-form-title">{editor === 'new' ? 'Новый автомобиль' : 'Редактирование автомобиля'}</h2>
          <CarForm key={editor === 'new' ? 'new' : editor.id} car={editor === 'new' ? undefined : editor} onSaved={save} onCancel={() => setEditor(null)} />
        </section>
      )}

      {selected && (
        <>
          <div className={styles.menu}>
            <div className={styles.tabs} role="group" aria-label="Действия с выбранным автомобилем">
              {TABS.map(({ key, label }) => (
                <button key={key} type="button" aria-pressed={key === tab} onClick={() => setTab(key)}>{label}</button>
              ))}
            </div>
            <div className={styles.manage} role="group" aria-label="Управление автомобилем">
              <button type="button" className="secondary" disabled={busy} onClick={() => setEditor(selected)}>Изменить</button>
              <button type="button" className="danger" disabled={busy} onClick={() => { void removeSelected() }}>Удалить</button>
            </div>
          </div>

          {tab === 'booking' ? <WeekBooking key={selected.id} car={selected} /> : (
            <VehicleOrders key={`${selected.id}-${tab}`} carId={selected.id} active={tab === 'repair'} />
          )}
        </>
      )}
    </div>
  )
}
