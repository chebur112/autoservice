import { Link } from 'react-router-dom'
import { ServiceSign } from '../components/ServiceSign'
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

const ARROW_ANGLE = { up: -90, upRight: -45, right: 0 }

function Arrow({ direction }: { direction: keyof typeof ARROW_ANGLE }) {
  return (
    <svg className={styles.arrow} viewBox="0 0 32 32" aria-hidden="true">
      <g transform={`rotate(${ARROW_ANGLE[direction]} 16 16)`}>
        <path d="M4 14h17V7l9 9-9 9v-7H4z" fill="currentColor" />
      </g>
    </svg>
  )
}

export function HomePage() {
  const user = useAppSelector((state) => state.auth.user)
  const main = !user
    ? { to: '/register', label: 'Записаться на ремонт' }
    : user.role === 'client'
      ? { to: '/bookings', label: 'Оставить заявку' }
      : { to: '/orders', label: 'Открыть заказы' }

  return (
    <div className={styles.page}>
      <nav className={styles.sign} aria-label="Куда дальше">
        <div className={styles.head}>
          <ServiceSign size={72} />
          <div>
            <h1 className={styles.title}>Автосервис</h1>
            <p className={styles.subtitle}>Ремонт и обслуживание легковых автомобилей</p>
          </div>
        </div>
        <ul className={styles.directions}>
          <li>
            <Link to={main.to} className={styles.direction}>
              <Arrow direction="up" />
              {main.label}
            </Link>
          </li>
          <li>
            <Link to="/services" className={styles.direction}>
              <Arrow direction="upRight" />
              Прайс на услуги
            </Link>
          </li>
          <li>
            <Link to="/parts" className={styles.direction}>
              <Arrow direction="right" />
              Запчасти на складе
            </Link>
          </li>
        </ul>
      </nav>

      <section aria-labelledby="steps-title" className={styles.process}>
        <h2 id="steps-title">Как проходит ремонт</h2>
        <p className={styles.lead}>
          Стоимость работ вы подтверждаете сами, до начала ремонта. Статус заказа виден в личном кабинете.
        </p>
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
