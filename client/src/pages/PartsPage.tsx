import { useState, type FormEvent } from 'react'
import { getParts, type PartsParams } from '../api/parts'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { Pagination } from '../components/Pagination'
import { PartCard } from '../components/PartCard'
import { useLoad } from '../hooks/useLoad'
import styles from './PartsPage.module.css'

const EMPTY_FORM = { search: '', inStock: false, priceFrom: '', priceTo: '' }

export function PartsPage() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [params, setParams] = useState<PartsParams>({ page: 1, limit: 12 })
  const [formError, setFormError] = useState('')
  const { data, loading, error } = useLoad(() => getParts(params), [params])

  function applyFilters(event: FormEvent) {
    event.preventDefault()
    const priceFrom = form.priceFrom ? Number(form.priceFrom) : undefined
    const priceTo = form.priceTo ? Number(form.priceTo) : undefined
    if (priceFrom !== undefined && priceTo !== undefined && priceFrom > priceTo) {
      setFormError('Цена «от» не может быть больше цены «до»')
      return
    }
    setFormError('')
    setParams({
      page: 1,
      limit: 12,
      search: form.search.trim() || undefined,
      inStock: form.inStock || undefined,
      priceFrom,
      priceTo,
    })
  }

  function resetFilters() {
    setForm(EMPTY_FORM)
    setFormError('')
    setParams({ page: 1, limit: 12 })
  }

  return (
    <>
      <h1>Запчасти на нашем складе</h1>
      <p className="muted">
        Эти запчасти мастер устанавливает при ремонте: наличие и цены актуальны на сегодня. Отдельно запчасти не
        продаются.
      </p>
      <form className="filters" onSubmit={applyFilters}>
        <FormField label="Название или артикул">
          <input value={form.search} onChange={(e) => setForm({ ...form, search: e.target.value })} />
        </FormField>
        <FormField label="Цена от, ₽">
          <input
            type="number"
            min="0"
            value={form.priceFrom}
            onChange={(e) => setForm({ ...form, priceFrom: e.target.value })}
          />
        </FormField>
        <FormField label="Цена до, ₽" error={formError}>
          <input
            type="number"
            min="0"
            value={form.priceTo}
            onChange={(e) => setForm({ ...form, priceTo: e.target.value })}
          />
        </FormField>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={form.inStock}
            onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
          />
          Только в наличии
        </label>
        <div className="actions">
          <button type="submit">Найти</button>
          <button type="button" className="secondary" onClick={resetFilters}>
            Сбросить
          </button>
        </div>
      </form>

      <LoadState loading={loading} error={error} empty={data?.items.length === 0} emptyText="Ничего не найдено" />
      {data && !loading && (
        <>
          <p className="muted">Найдено: {data.total}</p>
          <div className={styles.grid}>
            {data.items.map((part) => (
              <PartCard key={part.id} part={part} />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setParams({ ...params, page })} />
        </>
      )}
    </>
  )
}
