import styles from './Pagination.module.css'

interface Props {
  page: number
  pages: number
  onChange: (page: number) => void
}

export function Pagination({ page, pages, onChange }: Props) {
  if (pages <= 1) {
    return null
  }
  return (
    <nav className={styles.pagination} aria-label="Страницы">
      <button type="button" className="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ← Назад
      </button>
      <span>
        Страница {page} из {pages}
      </span>
      <button type="button" className="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Вперёд →
      </button>
    </nav>
  )
}
