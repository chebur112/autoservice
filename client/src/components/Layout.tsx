import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store'
import { Header } from './Header'
import styles from './Layout.module.css'

const YEAR = new Date().getFullYear()

export function Layout() {
  const { pathname } = useLocation()
  const client = useAppSelector((state) => state.auth.user?.role === 'client')
  const customerView = ['/', '/cars', '/login', '/register', '/profile', '/parts'].includes(pathname)

  return (
    <div className={styles.page}>
      <Header compact={customerView} />
      <main className={customerView ? `${styles.main} ${styles.customer}` : styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>© {YEAR} Автосервис. Учебный проект</span>
          <nav aria-label="Навигация в подвале">
            {client && customerView ? (
              <>
                <Link to="/bookings">Мои заявки</Link>
                <Link to="/orders">Мои заказы</Link>
              </>
            ) : (
              <>
                <Link to="/services">Услуги и цены</Link>
                <Link to="/parts">Каталог запчастей</Link>
              </>
            )}
          </nav>
        </div>
      </footer>
    </div>
  )
}
