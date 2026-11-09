import styles from './PlateNumber.module.css'

const PLATE = /^([А-ЯA-Z]\d{3}[А-ЯA-Z]{2})(\d{2,3})$/i

export function PlateNumber({ plate }: { plate: string }) {
  const match = plate.match(PLATE)
  if (!match) {
    return <span className={styles.plate}>{plate}</span>
  }
  return (
    <span className={styles.plate} aria-label={`Госномер ${plate}`}>
      <span className={styles.main}>{match[1]}</span>
      <span className={styles.region}>
        {match[2]}
        <span className={styles.rus} aria-hidden="true">
          RUS
        </span>
      </span>
    </span>
  )
}
