import type { ChangeEvent } from 'react'
import * as ordersApi from '../../api/orders'
import { useAction } from '../../hooks/useAction'
import type { Order } from '../../types'
import { formatDateTime } from '../../utils/format'
import { useConfirm } from '../confirm/ConfirmContext'
import { FormField } from '../FormField'
import { useNotice } from '../notice/NoticeContext'
import styles from './OrderPhotos.module.css'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export function OrderPhotos({ order, onChanged }: { order: Order; onChanged: () => void }) {
  const notice = useNotice()
  const confirm = useConfirm()
  const { busy, run } = useAction()
  const photos = order.photos ?? []
  const canUpload = order.actions?.canUploadPhoto ?? false
  const canDelete = order.actions?.canDeletePhoto ?? false

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    if (files.length === 0) {
      return
    }
    if (files.some((file) => !IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE)) {
      notice.error('Каждое фото должно быть в формате JPEG, PNG или WebP и размером до 5 МБ')
      return
    }
    await run(async () => {
      for (const file of files) {
        await ordersApi.uploadOrderPhoto(order.id, file)
      }
    }, files.length === 1 ? 'Фото загружено' : `Загружено фото: ${files.length}`)
    onChanged()
  }

  async function remove(photoId: number) {
    const answer = await confirm({ title: 'Удалить фото?', message: 'Файл будет удалён без возможности восстановления.', confirmLabel: 'Удалить', danger: true })
    if (answer !== null && (await run(() => ordersApi.deleteOrderPhoto(order.id, photoId), 'Фото удалено'))) {
      onChanged()
    }
  }

  if (photos.length === 0 && !canUpload) {
    return null
  }

  return (
    <section className="stack">
      <h2>Фото повреждений</h2>
      {canUpload && (
        <FormField label={`${photos.length ? 'Добавить ещё фото' : 'Добавить фото'} (JPEG, PNG, WebP до 5 МБ каждое)`}>
          <input type="file" accept={IMAGE_TYPES.join(',')} multiple disabled={busy} onChange={upload} />
        </FormField>
      )}
      {photos.length === 0 && <p className="muted">Фото пока нет</p>}
      <div className={styles.photos}>
        {photos.map((photo) => (
          <figure key={photo.id} className={styles.photo}>
            <a href={photo.url} target="_blank" rel="noreferrer">
              <img src={photo.url} alt={`Фото повреждения от ${formatDateTime(photo.uploaded_at)}`} />
            </a>
            <figcaption className="muted">{formatDateTime(photo.uploaded_at)}</figcaption>
            {canDelete && (
              <button type="button" className="danger" disabled={busy} onClick={() => remove(photo.id)}>
                Удалить
              </button>
            )}
          </figure>
        ))}
      </div>
    </section>
  )
}
