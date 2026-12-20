import type { Order, OrderPhoto, OrderStatus, Page } from '../types'
import { api } from './client'

export interface OrdersParams {
  carId?: number
  status?: OrderStatus
  active?: boolean
  masterId?: number
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}

export interface CreateOrderData {
  bookingId?: number
  carId?: number
  masterId: number
  complaint: string
  mileage?: number
}

export async function getOrders(params: OrdersParams) {
  return (await api.get<Page<Order>>('/orders', { params })).data
}

export async function getOrder(id: number) {
  return (await api.get<Order>(`/orders/${id}`)).data
}

export async function createOrder(data: CreateOrderData) {
  return (await api.post<Order>('/orders', data)).data
}

export async function changeOrderStatus(id: number, status: OrderStatus, reason?: string) {
  return (await api.patch<Order>(`/orders/${id}/status`, { status, reason })).data
}

export async function setDiagnosis(id: number, diagnosis: string) {
  return (await api.patch<Order>(`/orders/${id}/diagnosis`, { diagnosis })).data
}

export async function addOrderService(id: number, serviceId: number, quantity: number) {
  return (await api.post<Order>(`/orders/${id}/services`, { serviceId, quantity })).data
}

export async function removeOrderService(id: number, itemId: number) {
  return (await api.delete<Order>(`/orders/${id}/services/${itemId}`)).data
}

export async function addOrderPart(id: number, partId: number, quantity: number) {
  return (await api.post<Order>(`/orders/${id}/parts`, { partId, quantity })).data
}

export async function removeOrderPart(id: number, itemId: number) {
  return (await api.delete<Order>(`/orders/${id}/parts/${itemId}`)).data
}

export async function uploadOrderPhoto(id: number, file: File) {
  const form = new FormData()
  form.append('photo', file)
  return (await api.post<OrderPhoto>(`/orders/${id}/photos`, form)).data
}

export async function deleteOrderPhoto(id: number, photoId: number) {
  await api.delete(`/orders/${id}/photos/${photoId}`)
}
