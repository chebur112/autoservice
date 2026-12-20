import styles from './LoadState.module.css'

interface Props {
  loading: boolean
  error: string | null
  empty?: boolean
  emptyText?: string
}

export function LoadState({ loading, error, empty, emptyText = 'Здесь пока ничего нет' }: Props) {
  if (loading) {
    return (
      <div className={styles.skeleton} role="status" aria-busy="true" aria-label="Загрузка">
        <span />
        <span />
        <span />
      </div>
    )
  }
  if (error) {
    return (
      <p className={styles.error} role="alert">
        {error}
      </p>
    )
  }
  if (empty) {
    return <p className={styles.empty}>{emptyText}</p>
  }
  return null
}
