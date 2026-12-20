import type { FormEventHandler, ReactNode } from 'react'
import styles from './AuthPage.module.css'

interface Props {
  title: string
  description: string
  wide?: boolean
  onSubmit: FormEventHandler<HTMLFormElement>
  children: ReactNode
}

export function AuthPanel({ title, description, wide, onSubmit, children }: Props) {
  return (
    <div className={wide ? `${styles.layout} ${styles.wide}` : styles.layout}>
      <form className={styles.form} aria-labelledby="auth-title" onSubmit={onSubmit} noValidate>
        <header className={styles.heading}>
          <h1 id="auth-title">{title}</h1>
          <p>{description}</p>
        </header>
        {children}
      </form>
      <img className={styles.photo} src="/service-bay.webp" alt="" width={1040} height={693} />
    </div>
  )
}
