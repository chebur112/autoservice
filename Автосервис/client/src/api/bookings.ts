import type { Booking, BookingStatus, Page } from '../types'
import { api } from './client'

export interface BookingsParams {
  status?: BookingStatus
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}

export async function getBookings(params: BookingsParams) {
  return (await api.get<Page<Booking>>('/bookings', { params })).data
}

export async function createBooking(data: { carId: number; desiredAt: string; comment?: string }) {
  return (await api.post<Booking>('/bookings', data)).data
}

export async function cancelBooking(id: number) {
  return (await api.patch<Booking>(`/bookings/${id}/cancel`)).data
}

export async function confirmBooking(id: number) {
  return (await api.patch<Booking>(`/bookings/${id}/confirm`)).data
}

export async function rejectBooking(id: number, reason: string) {
  return (await api.patch<Booking>(`/bookings/${id}/reject`, { reason })).data
}
