import type { Car } from '../types'
import { api } from './client'

export interface CarData {
  brand: string
  model: string
  year: number
  plate: string
  vin?: string
  userId?: number
}

export async function getCars(userId?: number) {
  return (await api.get<Car[]>('/cars', { params: { userId } })).data
}

export async function createCar(data: CarData) {
  return (await api.post<Car>('/cars', data)).data
}

export async function updateCar(id: number, data: Partial<Omit<CarData, 'userId'>>) {
  return (await api.patch<Car>(`/cars/${id}`, data)).data
}

export async function deleteCar(id: number) {
  await api.delete(`/cars/${id}`)
}
