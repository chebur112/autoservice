import type { Car, User } from '../types'

const priceFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
})

export function formatPrice(value: string | number) {
  return priceFormat.format(Number(value))
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('ru-RU')
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  const match = digits.match(/^[78](\d{3})(\d{3})(\d{2})(\d{2})$/)
  if (match) {
    return `+7 (${match[1]}) ${match[2]}-${match[3]}-${match[4]}`
  }
  const groups = digits.match(/^(\d{1,3})(\d{3})(\d{3})(\d{2,})$/)
  return groups ? `+${groups[1]} ${groups[2]} ${groups[3]} ${groups[4]}` : phone
}

export function fullName(user?: User) {
  if (!user) {
    return '—'
  }
  return [user.lastname, user.firstname, user.middlename].filter(Boolean).join(' ')
}

export function carTitle(car?: Car) {
  return car ? `${car.brand} ${car.model}, ${car.plate}` : '—'
}
