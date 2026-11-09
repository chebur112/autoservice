import { Link } from 'react-router-dom'
import { ORDER_STATUS_LABELS } from '../constants/labels'
import { useAppSelector } from '../store'
import type { OrderStatus } from '../types'
import styles from './HomePage.module.css'

const STEPS: { status: OrderStatus; text: string }[] = [
  { status: 'accepted', text: 'Приёмщик оформляет заказ-наряд и назначает мастера.' },
  { status: 'diagnostics', text: 'Мастер осматривает автомобиль и составляет список работ и запчастей.' },
  { status: 'approval', text: 'Вы видите стоимость в личном кабинете и решаете, ремонтировать ли.' },
  { status: 'in_work', text: 'После вашего подтверждения мастер выполняет работы.' },
  { status: 'ready', text: 'Автомобиль готов — можно приезжать.' },
  { status: 'issued', text: 'Приёмщик выдаёт автомобиль, заказ закрыт.' },
]

export function HomePage() {
  const user = useAppSelector((state) => state.auth.user)
  const action = !user
    ? { to: '/register', label: 'Записаться на ремонт' }
    : user.role === 'client'
      ? { to: '/bookings', label: 'Оставить заявку' }
      : { to: '/orders', label: 'Открыть заказы' }

  return (
    <div className={styles.page}>
      <section className={styles.intro}>
        <p className={styles.kicker}>Автосервис · ремонт и обслуживание</p>
        <h1>Ремонт без звонков и сюрпризов в счёте</h1>
        <p className={styles.lead}>
          Запишитесь на удобное время, следите за статусом ремонта и подтверждайте стоимость работ до их начала.
        </p>
        <div className="actions">
          <Link to={action.to} className={styles.primary}>
            {action.label}
          </Link>
          <Link to="/services" className={styles.secondary}>
            Прайс на услуги
          </Link>
          <Link to="/parts" className={styles.secondary}>
            Запчасти на складе
          </Link>
        </div>
      </section>

      <section aria-labelledby="steps-title">
        <h2 id="steps-title">Как проходит ремонт</h2>
        <ol className={styles.steps}>
          {STEPS.map((step) => (
            <li key={step.status}>
              <strong>{ORDER_STATUS_LABELS[step.status]}</strong>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
