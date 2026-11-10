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
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) {
      notice.error('Нужно изображение JPEG, PNG или WebP размером до 5 МБ')
      return
    }
    if (await run(() => ordersApi.uploadOrderPhoto(order.id, file), 'Фото загружено')) {
      onChanged()
    }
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
        <FormField label="Загрузить фото (JPEG, PNG, WebP до 5 МБ)">
          <input type="file" accept={IMAGE_TYPES.join(',')} disabled={busy} onChange={upload} />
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
