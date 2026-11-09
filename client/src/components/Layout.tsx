import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import styles from './Layout.module.css'

const YEAR = new Date().getFullYear()

export function Layout() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        © {YEAR} Автосервис · курсовой проект
      </footer>
    </div>
  )
}
