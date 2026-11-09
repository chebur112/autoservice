interface Props {
  loading: boolean
  error: string | null
  empty?: boolean
  emptyText?: string
}

export function LoadState({ loading, error, empty, emptyText = 'Здесь пока ничего нет' }: Props) {
  if (loading) {
    return <p className="muted">Загрузка…</p>
  }
  if (error) {
    return <p className="error">{error}</p>
  }
  if (empty) {
    return <p className="muted">{emptyText}</p>
  }
  return null
}
