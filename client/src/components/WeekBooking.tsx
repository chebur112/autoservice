import { useEffect, useState, type FormEvent } from 'react'
import { createBooking } from '../api/bookings'
import { useAction } from '../hooks/useAction'
import type { Car } from '../types'
import { Icon } from './Icon'
import styles from './WeekBooking.module.css'

const TIMES = ['10:00', '13:30', '16:00']
const DAY_NAMES = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const fullDate = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
const monthFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long' })

function dayAt(date: Date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)
}

function monday(date: Date) {
  return dayAt(date, -((date.getDay() + 6) % 7))
}

function visitAt(date: Date, time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes)
}

function monthLabel(date: Date) {
  const month = monthFormat.format(date)
  return month.charAt(0).toUpperCase() + month.slice(1)
}

export function WeekBooking({ car }: { car: Car }) {
  const [now, setNow] = useState(() => new Date())
  const today = dayAt(now)
  const [selectedDay, setDay] = useState(() => visitAt(today, TIMES[TIMES.length - 1]) > now ? today : dayAt(today, 1))
  const [time, setTime] = useState(TIMES[0])
  const [submitted, setSubmitted] = useState('')
  const { busy, run } = useAction()

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const day = selectedDay < today ? today : selectedDay
  const week = monday(day)
  const end = dayAt(week, 6)
  const month = end.getMonth() === week.getMonth() ? monthLabel(week) : `${monthLabel(week)} — ${monthLabel(end)}`
  const options = TIMES.filter((option) => visitAt(day, option) > now)
  const chosenTime = options.includes(time) ? time : options[0]
  const slot = chosenTime ? visitAt(day, chosenTime).toISOString() : ''

  function moveWeek(delta: number) {
    const next = dayAt(day, delta * 7)
    setDay(next < today ? today : next)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!slot || slot === submitted || new Date(slot) <= new Date()) {
      return
    }
    if (await run(() => createBooking({ carId: car.id, desiredAt: slot }), 'Заявка отправлена')) {
      setSubmitted(slot)
    }
  }

  return (
    <form className={styles.calendar} onSubmit={submit}>
      <div className={styles.head}>
        <h2>Выберите день визита</h2>
        <div className={styles.month}>
          <button type="button" className="secondary" aria-label="Предыдущая неделя" disabled={week <= monday(today)} onClick={() => moveWeek(-1)}>‹</button>
          <span aria-live="polite">{month}</span>
          <button type="button" className="secondary" aria-label="Следующая неделя" onClick={() => moveWeek(1)}>›</button>
        </div>
      </div>
      <div className={styles.week} role="group" aria-label="День визита">
        {DAY_NAMES.map((name, offset) => {
          const date = dayAt(week, offset)
          return (
            <button
              key={name}
              type="button"
              className={`secondary ${styles.day}`}
              aria-label={fullDate.format(date)}
              aria-pressed={date.getTime() === day.getTime()}
              disabled={visitAt(date, TIMES[TIMES.length - 1]) <= now || busy}
              onClick={() => setDay(date)}
            >
              <span>{name}</span><strong>{date.getDate()}</strong>
            </button>
          )
        })}
      </div>
      <div className={styles.actions}>
        <div className={styles.hours} role="group" aria-label="Желаемое время визита">
          <strong>Время</strong>
          {TIMES.map((option) => (
            <button
              key={option}
              type="button"
              className="secondary"
              aria-pressed={option === chosenTime}
              disabled={!options.includes(option) || busy}
              onClick={() => setTime(option)}
            >
              {option}
            </button>
          ))}
        </div>
        <button className={styles.submit} type="submit" disabled={!slot || slot === submitted || busy}>
          Записать {car.brand} {car.model} <Icon name="arrow" size={17} />
        </button>
      </div>
      <p className={styles.hint}>{slot && slot === submitted ? 'Заявка отправлена. Ожидайте подтверждения.' : 'Автосервис подтвердит желаемое время после получения заявки.'}</p>
    </form>
  )
}
