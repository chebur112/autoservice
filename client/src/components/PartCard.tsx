import { useState } from 'react'
import type { Part } from '../types'
import { formatPrice } from '../utils/format'
import { Icon } from './Icon'
import styles from './PartCard.module.css'

export function PartCard({ part }: { part: Part }) {
  const [unavailableImage, setUnavailableImage] = useState<string>()
  const image = part.url_image

  return (
    <article className={styles.card}>
      {image && unavailableImage !== image ? (
        <img className={styles.image} src={image} alt={part.name} loading="lazy" onError={() => setUnavailableImage(image)} />
      ) : (
        <div className={styles.noImage}>
          <Icon name="parts" size={30} />
          Нет фото
        </div>
      )}
      <div className={styles.details}>
        <h2 className={styles.name}>{part.name}</h2>
        <div className={styles.article}>Артикул {part.article}</div>
        <div className={styles.footer}>
          <strong className={styles.price}>{formatPrice(part.price)}</strong>
          <span className={part.count > 0 ? styles.inStock : styles.outOfStock}>
            {part.count > 0 ? `В наличии: ${part.count} шт.` : 'Нет в наличии'}
          </span>
        </div>
      </div>
    </article>
  )
}
