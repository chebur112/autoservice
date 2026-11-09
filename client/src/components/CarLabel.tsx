import type { Car } from '../types'
import { PlateNumber } from './PlateNumber'
import styles from './CarLabel.module.css'

export function CarLabel({ car }: { car?: Car }) {
  if (!car) {
    return <>—</>
  }
  return (
    <span className={styles.car}>
      <span>
        {car.brand} {car.model}
      </span>
      <PlateNumber plate={car.plate} />
    </span>
  )
}
