import { NavLink } from 'react-router-dom'
import { ROLE_LABELS } from '../constants/labels'
import { logout } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store'
import type { Role } from '../types'
import { ServiceSign } from './ServiceSign'
import styles from './Header.module.css'

interface NavItem {
  to: string
  label: string
  roles?: Role[]
}

const NAV: NavItem[] = [
  { to: '/services', label: 'Услуги' },
  { to: '/parts', label: 'Запчасти' },
  { to: '/cars', label: 'Мои автомобили', roles: ['client'] },
  { to: '/cars', label: 'Автомобили', roles: ['receptionist', 'admin'] },
  { to: '/bookings', label: 'Заявки', roles: ['client', 'receptionist', 'admin'] },
  { to: '/orders', label: 'Мои заказы', roles: ['client', 'master'] },
  { to: '/orders', label: 'Заказы', roles: ['receptionist', 'admin'] },
  { to: '/orders/new', label: 'Новый заказ', roles: ['receptionist', 'admin'] },
  { to: '/clients', label: 'Клиенты', roles: ['receptionist', 'admin'] },
  { to: '/admin/users', label: 'Пользователи', roles: ['admin'] },
  { to: '/admin/services', label: 'Прайс', roles: ['admin'] },
  { to: '/admin/parts', label: 'Склад', roles: ['admin'] },
]

export function Header() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const items = NAV.filter((item) => !item.roles || (user && item.roles.includes(user.role)))

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <NavLink to="/" className={styles.logo}>
          <ServiceSign size={36} />
          Автосервис
        </NavLink>
        <nav className={styles.nav} aria-label="Основная навигация">
          {items.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end
              className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.user}>
          {user ? (
            <>
              <span className={styles.name}>
                {user.firstname}
                <span className={styles.role}>{ROLE_LABELS[user.role]}</span>
              </span>
              <button type="button" className={styles.logout} onClick={() => dispatch(logout())}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={styles.link}>
                Вход
              </NavLink>
              <NavLink to="/register" className={styles.link}>
                Регистрация
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
