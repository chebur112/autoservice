import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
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
  { to: '/bookings', label: 'Заявки', roles: ['client', 'receptionist', 'admin'] },
  { to: '/orders', label: 'Мои заказы', roles: ['client', 'master'] },
  { to: '/orders', label: 'Заказы', roles: ['receptionist', 'admin'] },
  { to: '/orders/new', label: 'Новый заказ', roles: ['receptionist', 'admin'] },
  { to: '/clients', label: 'Клиенты', roles: ['receptionist', 'admin'] },
]

const ADMIN_NAV: NavItem[] = [
  { to: '/admin/users', label: 'Пользователи' },
  { to: '/admin/services', label: 'Прайс' },
  { to: '/admin/parts', label: 'Склад' },
]

const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)

export function Header() {
  const dispatch = useAppDispatch()
  const { pathname } = useLocation()
  const user = useAppSelector((state) => state.auth.user)
  const menuRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    function close(event: MouseEvent | KeyboardEvent) {
      const outside = !menuRef.current?.contains(event.target as Node)
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : outside) {
        menuRef.current?.removeAttribute('open')
      }
    }
    document.addEventListener('click', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('click', close)
      document.removeEventListener('keydown', close)
    }
  }, [])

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
            <NavLink key={item.label} to={item.to} end className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <details key={pathname} ref={menuRef} className={styles.menu}>
              <summary className={pathname.startsWith('/admin') ? `${styles.link} ${styles.active}` : styles.link}>
                Управление
              </summary>
              <div className={styles.menuList}>
                {ADMIN_NAV.map((item) => (
                  <NavLink key={item.to} to={item.to} className={linkClass}>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </details>
          )}
        </nav>
        <div className={styles.user}>
          {user ? (
            <>
              <NavLink to="/profile" className={styles.name} title="Профиль">
                {user.firstname}
                <span className={styles.role}>{ROLE_LABELS[user.role]}</span>
              </NavLink>
              <button type="button" className={styles.logout} onClick={() => dispatch(logout())}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Вход
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Регистрация
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
