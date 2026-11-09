import type { Page, Part } from '../types'
import { api } from './client'

export interface PartsParams {
  search?: string
  inStock?: boolean
  priceFrom?: number
  priceTo?: number
  page?: number
  limit?: number
}

export interface PartData {
  name: string
  article: string
  price: number
  count?: number
  is_active?: boolean
}

export async function getParts(params: PartsParams) {
  return (await api.get<Page<Part>>('/parts', { params })).data
}

export async function createPart(data: PartData) {
  return (await api.post<Part>('/parts', data)).data
}

export async function updatePart(id: number, data: Partial<PartData>) {
  return (await api.patch<Part>(`/parts/${id}`, data)).data
}

export async function uploadPartImage(id: number, file: File) {
  const form = new FormData()
  form.append('image', file)
  return (await api.post<Part>(`/parts/${id}/image`, form)).data
}

export async function deletePart(id: number) {
  await api.delete(`/parts/${id}`)
}
