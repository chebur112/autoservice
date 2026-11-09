import { Link } from 'react-router-dom'
import { useAppSelector } from '../store'
import styles from './HomePage.module.css'

export function HomePage() {
  const user = useAppSelector((state) => state.auth.user)

  return (
    <div className="stack">
      <section className={`card ${styles.hero}`}>
        <h1>Автосервис</h1>
        <p>
          Диагностика, ремонт и обслуживание автомобилей. Запишитесь на удобное время, следите за статусом
          ремонта и согласуйте стоимость работ онлайн.
        </p>
        <div className="actions">
          {!user && (
            <Link to="/register" className={styles.button}>
              Записаться на ремонт
            </Link>
          )}
          {user?.role === 'client' && (
            <Link to="/bookings" className={styles.button}>
              Оставить заявку
            </Link>
          )}
          {user && user.role !== 'client' && (
            <Link to="/orders" className={styles.button}>
              Открыть заказы
            </Link>
          )}
        </div>
      </section>
      <section className={styles.grid}>
        <Link to="/services" className={`card ${styles.tile}`}>
          <h2>Прайс на услуги</h2>
          <p className="muted">Стоимость работ и нормо-часы</p>
        </Link>
        <Link to="/parts" className={`card ${styles.tile}`}>
          <h2>Каталог запчастей</h2>
          <p className="muted">Наличие и цены на складе</p>
        </Link>
      </section>
    </div>
  )
}
