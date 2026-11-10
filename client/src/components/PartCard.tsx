import type { Part } from '../types'
import { formatPrice } from '../utils/format'
import styles from './PartCard.module.css'

export function PartCard({ part }: { part: Part }) {
  return (
    <article className={`card ${styles.card}`}>
      {part.url_image ? (
        <img className={styles.image} src={part.url_image} alt={part.name} loading="lazy" />
      ) : (
        <div className={styles.noImage}>Нет фото</div>
      )}
      <h3 className={styles.name}>{part.name}</h3>
      <div className={styles.article}>Артикул {part.article}</div>
      <div className={styles.footer}>
        <strong className={styles.price}>{formatPrice(part.price)}</strong>
        <span className={part.count > 0 ? styles.inStock : styles.outOfStock}>
          {part.count > 0 ? `В наличии: ${part.count} шт.` : 'Нет в наличии'}
        </span>
      </div>
    </article>
  )
}
