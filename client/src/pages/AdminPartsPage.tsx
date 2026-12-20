import { useState, type ChangeEvent, type FormEvent } from 'react'
import { deletePart, getParts, updatePart, uploadPartImage } from '../api/parts'
import { useConfirm } from '../components/confirm/ConfirmContext'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { Pagination } from '../components/Pagination'
import { PartForm } from '../components/PartForm'
import { useNotice } from '../components/notice/NoticeContext'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import type { Part } from '../types'
import { formatPrice } from '../utils/format'
import styles from './AdminPartsPage.module.css'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function AdminPartsPage() {
  const notice = useNotice()
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState({ search: '', page: 1 })
  const { data, loading, error, reload } = useLoad(
    () => getParts({ search: query.search || undefined, page: query.page, limit: 10 }),
    [query],
  )
  const { busy, run } = useAction()
  const confirm = useConfirm()
  const [editing, setEditing] = useState<Part | null>(null)

  async function act(action: () => Promise<unknown>, text: string) {
    if (await run(action, text)) {
      reload()
      return true
    }
    return false
  }

  function upload(part: Part, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    if (!IMAGE_TYPES.includes(file.type) || file.size > 5 * 1024 * 1024) {
      notice.error('Нужно изображение JPEG, PNG или WebP размером до 5 МБ')
      return
    }
    void act(() => uploadPartImage(part.id, file), 'Фото загружено')
  }

  async function remove(id: number, name: string) {
    const answer = await confirm({
      title: `Удалить запчасть «${name}»?`,
      message: 'Если запчасть уже есть в заказах, удалить её нельзя — снимите отметку «Активна».',
      confirmLabel: 'Удалить',
      danger: true,
    })
    if (answer !== null) {
      await act(() => deletePart(id), 'Запчасть удалена')
    }
  }

  function find(event: FormEvent) {
    event.preventDefault()
    setQuery({ search: search.trim(), page: 1 })
  }

  return (
    <div className="stack">
      <h1>Склад запчастей</h1>
      <PartForm
        key={editing?.id ?? 'new'}
        part={editing ?? undefined}
        onCancel={editing ? () => setEditing(null) : undefined}
        onSaved={() => {
          setEditing(null)
          reload()
        }}
      />

      <form className="filters" onSubmit={find}>
        <FormField label="Название или артикул">
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
        </FormField>
        <button type="submit">Найти</button>
      </form>

      <LoadState loading={loading} error={error} empty={data?.items.length === 0} emptyText="Ничего не найдено" />
      {data && data.items.length > 0 && (
        <>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Фото</th>
                  <th>Запчасть</th>
                  <th className="right">Цена</th>
                  <th className="right">Остаток</th>
                  <th>Активна</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.items.map((part) => (
                  <tr key={part.id}>
                    <td>
                      {part.url_image ? (
                        <img className={styles.thumb} src={part.url_image} alt={part.name} />
                      ) : (
                        <span className="muted">Нет фото</span>
                      )}
                    </td>
                    <td>
                      {part.name}
                      <div className="muted">{part.article}</div>
                    </td>
                    <td className="right nowrap">{formatPrice(part.price)}</td>
                    <td className="right">{part.count}</td>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Запчасть «${part.name}» активна`}
                        checked={part.is_active}
                        disabled={busy}
                        onChange={(e) =>
                          act(
                            () => updatePart(part.id, { is_active: e.target.checked }),
                            e.target.checked ? 'Запчасть показана в каталоге' : 'Запчасть скрыта из каталога',
                          )
                        }
                      />
                    </td>
                    <td>
                      <div className="actions">
                        <button type="button" className="secondary" onClick={() => setEditing(part)}>
                          Изменить
                        </button>
                        <label className={styles.upload}>
                          Фото
                          <input
                            type="file"
                            accept={IMAGE_TYPES.join(',')}
                            disabled={busy}
                            onChange={(e) => upload(part, e)}
                          />
                        </label>
                        <button
                          type="button"
                          className="danger"
                          disabled={busy}
                          onClick={() =>
                            remove(part.id, part.name)
                          }
                        >
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setQuery({ ...query, page })} />
        </>
      )}
    </div>
  )
}
