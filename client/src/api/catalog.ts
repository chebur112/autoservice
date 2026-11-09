import type { ServiceItem } from '../types'
import { api } from './client'

export interface ServiceData {
  name: string
  price: number
  norm_hours?: number
  is_active?: boolean
}

export async function getServices() {
  return (await api.get<ServiceItem[]>('/services')).data
}

export async function createService(data: ServiceData) {
  return (await api.post<ServiceItem>('/services', data)).data
}

export async function updateService(id: number, data: Partial<ServiceData>) {
  return (await api.patch<ServiceItem>(`/services/${id}`, data)).data
}

export async function deleteService(id: number) {
  await api.delete(`/services/${id}`)
}
