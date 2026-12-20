import { useEffect, useRef, type FormEvent } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ROLE_LABELS } from '../constants/labels'
import { logout } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store'
import type { Role } from '../types'
import { Icon } from './Icon'
import { ServiceSign } from './ServiceSign'
import styles from './Header.module.css'

interface NavItem {
  to: string
  label: string
  roles?: Role[]
}

const CUSTOMER_NAV: NavItem[] = [
  { to: '/services', label: 'Услуги' },
  { to: '/parts', label: 'Запчасти' },
  { to: '/cars', label: 'Мой гараж', roles: ['client'] },
]

const NAV: NavItem[] = [
  ...CUSTOMER_NAV,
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

export function Header({ compact }: { compact: boolean }) {
  const dispatch = useAppDispatch()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const user = useAppSelector((state) => state.auth.user)
  const menuRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    function close(event: MouseEvent | KeyboardEvent) {
      const outside = !menuRef.current?.contains(event.target as Node)
      if (event instanceof KeyboardEvent && event.key === 'Escape' && menuRef.current?.open) {
        menuRef.current.open = false
        menuRef.current.querySelector('summary')?.focus()
      } else if (event instanceof MouseEvent && outside) {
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

  const customerHeader = compact && (!user || user.role === 'client')
  const items = customerHeader ? CUSTOMER_NAV : NAV.filter((item) => !item.roles || (user && item.roles.includes(user.role)))
  const query = pathname === '/parts' ? new URLSearchParams(search).get('q') ?? '' : ''

  function searchParts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    const params = new URLSearchParams(pathname === '/parts' ? search : '')
    params.delete('page')
    if (term) {
      params.set('q', term)
    } else {
      params.delete('q')
    }
    navigate({ pathname: '/parts', search: params.toString() })
  }

  const navigation = (
    <nav className={styles.nav} aria-label="Основная навигация">
      {items.map((item) => (
        <NavLink
          key={item.label}
          to={item.to}
          end={item.to !== '/orders' || pathname === '/orders/new'}
          className={({ isActive }) => linkClass({ isActive: isActive || (pathname === '/' && item.to === '/services') })}
        >
          {!compact && item.to === '/parts' && <Icon name="parts" size={18} />}
          {item.label}
        </NavLink>
      ))}
      {!user && !compact && <NavLink to="/register" className={linkClass}>Регистрация</NavLink>}
      {user?.role === 'admin' && (
        <details key={pathname} ref={menuRef} className={styles.menu}>
          <summary className={pathname.startsWith('/admin') ? `${styles.link} ${styles.active}` : styles.link}>
            Управление
          </summary>
          <div className={styles.menuList}>
            {ADMIN_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>{item.label}</NavLink>
            ))}
          </div>
        </details>
      )}
    </nav>
  )

  return (
    <header className={compact ? `${styles.header} ${styles.compact}` : styles.header}>
      <div className={styles.inner}>
        <NavLink to="/" className={styles.logo}>
          <ServiceSign />
          Автосервис
        </NavLink>
        {compact ? navigation : (
          <form key={query} className={styles.search} role="search" onSubmit={searchParts}>
            <span className={styles.searchIcon}><Icon name="search" size={20} /></span>
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Название или артикул"
              aria-label="Поиск запчастей"
            />
            <button type="submit">Найти</button>
          </form>
        )}
        <div className={styles.user}>
          {user ? (
            <>
              <NavLink to="/profile" className={styles.account} aria-label={`Профиль, ${user.firstname}`}>
                {compact ? 'Профиль' : (
                  <>
                    <Icon name="user" size={21} />
                    <span>
                      {user.firstname}
                      <small>{ROLE_LABELS[user.role]}</small>
                    </span>
                  </>
                )}
              </NavLink>
              <button type="button" className={`secondary ${styles.logout}`} onClick={() => dispatch(logout())}>
                Выйти
              </button>
            </>
          ) : (
            <NavLink to="/login" className={styles.account}>
              {!compact && <Icon name="user" size={21} />}
              <span>Войти</span>
            </NavLink>
          )}
        </div>
      </div>
      {!compact && <div className={styles.navBar}>{navigation}</div>}
    </header>
  )
}
