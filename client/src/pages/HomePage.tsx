import { Link } from 'react-router-dom'
import { getServices } from '../api/catalog'
import { HomeBooking } from '../components/BookingForm'
import { Icon } from '../components/Icon'
import { LoadState } from '../components/LoadState'
import { useLoad } from '../hooks/useLoad'
import { useAppSelector } from '../store'
import type { ServiceItem } from '../types'
import styles from './HomePage.module.css'

const GROUPS = [
  { title: 'Диагностика', description: 'Осмотр автомобиля и проверка неисправностей', match: /диагност/i },
  { title: 'Техническое обслуживание', description: 'Замена масла, фильтров и жидкостей', match: /масл|фильтр/i },
  { title: 'Тормозная система', description: 'Осмотр, замена дисков и колодок', match: /тормоз|колод/i },
  { title: 'Подвеска и рулевое управление', description: 'Проверка и ремонт ходовой', match: /амортизатор|ходов|подвеск|схождени/i },
  { title: 'Шиномонтаж', description: 'Сезонная замена и балансировка колёс', match: /шиномонтаж|балансиров/i },
]

const price = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 })

function featuredPrices(services: ServiceItem[]) {
  const grouped = GROUPS.flatMap(({ match, ...group }) => {
    const cheapest = services.filter((service) => match.test(service.name))
      .reduce<ServiceItem | undefined>((lowest, service) => (
        !lowest || Number(service.price) < Number(lowest.price) ? service : lowest
      ), undefined)
    return cheapest ? [{ ...group, service: cheapest, from: true }] : []
  })
  return grouped.length ? grouped : services.slice(0, 5).map((service) => ({
    title: service.name,
    description: '',
    service,
    from: false,
  }))
}

export function HomePage() {
  const role = useAppSelector((state) => state.auth.user?.role)
  const { data, loading, error } = useLoad(getServices, [])
  const prices = featuredPrices(data ?? [])

  return (
    <div className={styles.page}>
      <div className={styles.columns}>
        <div className={styles.intro}>
          <h1>Услуги <span>сервиса</span></h1>
          <p>Диагностика, ремонт и обслуживание легковых автомобилей.</p>
          <img
            className={styles.workshop}
            src="/service-bay.webp"
            alt="Мастер осматривает автомобиль на станции обслуживания"
            width={1040}
            height={693}
            fetchPriority="high"
          />
        </div>

        <section className={styles.prices} aria-labelledby="price-title">
          <div className={styles.priceHead}>
            <h2 id="price-title">Услуги и цены</h2>
            <Link to="/services">Весь прайс</Link>
          </div>
          <LoadState loading={loading} error={error} empty={!prices.length} emptyText="Прайс пока пуст" />
          {!loading && !error && (
            <ul className={styles.list}>
              {prices.map(({ title, description, service, from }) => (
                <li key={title}>
                  <Link to={`/services#service-${service.id}`} className={styles.priceRow}>
                    <span>
                      <strong className={styles.priceName}>{title}</strong>
                      {description && <span className={styles.description}>{description}</span>}
                    </span>
                    <strong className={styles.price}>{from && 'от '}{price.format(Number(service.price))}</strong>
                    <span className={styles.arrow}><Icon name="arrow" size={17} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <HomeBooking role={role} />
    </div>
  )
}
