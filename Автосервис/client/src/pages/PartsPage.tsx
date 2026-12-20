import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getParts } from '../api/parts'
import { FormField } from '../components/FormField'
import { Icon } from '../components/Icon'
import { LoadState } from '../components/LoadState'
import { Pagination } from '../components/Pagination'
import { PartCard } from '../components/PartCard'
import { useLoad } from '../hooks/useLoad'
import styles from './PartsPage.module.css'

const EMPTY_FILTERS = { inStock: false, priceFrom: '', priceTo: '' }
type Filters = typeof EMPTY_FILTERS

function readPrice(value: string | null) {
  return value && Number.isFinite(Number(value)) && Number(value) >= 0 ? value : ''
}

function CatalogFilters({ initial, onApply, onReset }: {
  initial: Filters
  onApply: (filters: Filters) => void
  onReset: () => void
}) {
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')

  function apply(event: FormEvent) {
    event.preventDefault()
    if (form.priceFrom && form.priceTo && Number(form.priceFrom) > Number(form.priceTo)) {
      setError('Цена «от» не может быть больше цены «до»')
      return
    }
    setError('')
    onApply(form)
  }

  function reset() {
    setForm(EMPTY_FILTERS)
    setError('')
    onReset()
  }

  return (
    <form className={`card ${styles.filters}`} onSubmit={apply} aria-labelledby="filter-title">
      <h2 id="filter-title">Фильтры</h2>
      <div className={styles.range}>
        <FormField label="Цена от, ₽">
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.priceFrom}
            onChange={(e) => setForm({ ...form, priceFrom: e.target.value })}
          />
        </FormField>
        <FormField label="Цена до, ₽">
          <input
            type="number"
            min="0"
            step="0.01"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'price-error' : undefined}
            value={form.priceTo}
            onChange={(e) => setForm({ ...form, priceTo: e.target.value })}
          />
        </FormField>
      </div>
      {error && <p id="price-error" className={`error ${styles.filterError}`}>{error}</p>}
      <label className={styles.checkbox}>
        <input
          type="checkbox"
          checked={form.inStock}
          onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
        />
        Только в наличии
      </label>
      <div className={styles.actions}>
        <button type="submit">Применить</button>
        <button type="button" className="secondary" onClick={reset}>Сбросить</button>
      </div>
    </form>
  )
}

export function PartsPage() {
  const [url, setUrl] = useSearchParams()
  const query = url.get('q')?.trim() ?? ''
  const filters = {
    inStock: url.get('inStock') === 'true',
    priceFrom: readPrice(url.get('priceFrom')),
    priceTo: readPrice(url.get('priceTo')),
  }
  const requestedPage = Number(url.get('page'))
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const withoutQuery = new URLSearchParams(url)
  withoutQuery.delete('q')
  withoutQuery.delete('page')
  const { data, loading, error } = useLoad(() => getParts({
    page,
    limit: 12,
    search: query || undefined,
    inStock: filters.inStock || undefined,
    priceFrom: filters.priceFrom ? Number(filters.priceFrom) : undefined,
    priceTo: filters.priceTo ? Number(filters.priceTo) : undefined,
  }), [url])

  function applyFilters(next: Filters) {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (next.inStock) params.set('inStock', 'true')
    if (next.priceFrom) params.set('priceFrom', next.priceFrom)
    if (next.priceTo) params.set('priceTo', next.priceTo)
    setUrl(params)
  }

  function changePage(next: number) {
    const params = new URLSearchParams(url)
    if (next > 1) params.set('page', String(next))
    else params.delete('page')
    setUrl(params)
  }

  function searchParts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    const params = new URLSearchParams(withoutQuery)
    if (term) params.set('q', term)
    setUrl(params)
  }

  return (
    <>
      <header className={styles.heading}>
        <h1 className={styles.title}>Запчасти на нашем складе</h1>
        <p className={styles.intro}>Запчасти устанавливаем при ремонте. Отдельно их приобрести нельзя.</p>
        <form className={styles.search} role="search" key={query} onSubmit={searchParts}>
          <span className={styles.searchIcon}><Icon name="search" size={20} /></span>
          <input type="search" name="q" defaultValue={query} aria-label="Поиск запчастей" placeholder="Название или артикул" />
          <button type="submit">Найти</button>
        </form>
      </header>
      <div className={styles.layout}>
        <CatalogFilters
          key={JSON.stringify([query, filters])}
          initial={filters}
          onApply={applyFilters}
          onReset={() => applyFilters(EMPTY_FILTERS)}
        />
        <section className={styles.results} aria-label="Результаты поиска запчастей">
          <div className={styles.resultBar}>
            {query ? <strong>Поиск по запросу «{query}»</strong> : <strong>Каталог запчастей</strong>}
            <div className={styles.resultActions}>
              {data && !loading && <span>Найдено: {data.total}</span>}
              {query && <Link to={{ search: withoutQuery.toString() }}>Очистить поиск</Link>}
            </div>
          </div>
          <LoadState loading={loading} error={error} empty={data?.items.length === 0} emptyText="Ничего не найдено" />
          {data && !loading && !error && (
            <>
              {data.items.length > 0 && (
                <div className={styles.grid}>
                  {data.items.map((part) => <PartCard key={part.id} part={part} />)}
                </div>
              )}
              {data.page > data.pages && data.pages > 0
                ? <div><button type="button" className="secondary" onClick={() => changePage(1)}>К первой странице</button></div>
                : <Pagination page={data.page} pages={data.pages} onChange={changePage} />}
            </>
          )}
        </section>
      </div>
    </>
  )
}
