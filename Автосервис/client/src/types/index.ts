export type Role = 'client' | 'receptionist' | 'master' | 'admin'

export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled'

export type OrderStatus =
  | 'accepted'
  | 'diagnostics'
  | 'approval'
  | 'in_work'
  | 'ready'
  | 'issued'
  | 'cancelled'

export interface User {
  id: number
  username: string
  role: Role
  firstname: string
  lastname: string
  middlename: string | null
  phone: string
}

export interface Car {
  id: number
  user_id: number
  brand: string
  model: string
  year: number
  plate: string
  vin: string | null
  owner?: User
}

export interface ServiceItem {
  id: number
  name: string
  price: string
  norm_hours: string | null
  is_active: boolean
}

export interface Part {
  id: number
  name: string
  article: string
  price: string
  count: number
  url_image: string | null
  is_active: boolean
}

export interface Booking {
  id: number
  user_id: number
  car_id: number
  desired_at: string
  comment: string | null
  status: BookingStatus
  reject_reason: string | null
  created_at: string
  car?: Car
  client?: User
  order?: { id: number } | null
}

export interface OrderServiceLine {
  id: number
  service_id: number
  quantity: number
  price: string
  service?: ServiceItem
}

export interface OrderPartLine {
  id: number
  part_id: number
  quantity: number
  price: string
  part?: Part
}

export interface OrderPhoto {
  id: number
  url: string
  uploaded_at: string
  uploader?: User
}

export interface OrderHistoryItem {
  id: number
  status: OrderStatus
  changed_at: string
  author?: User
}

export interface Order {
  id: number
  booking_id: number | null
  car_id: number
  master_id: number
  created_by: number
  complaint: string
  mileage: number | null
  diagnosis: string | null
  cancel_reason: string | null
  status: OrderStatus
  total: string
  created_at: string
  closed_at: string | null
  car?: Car
  master?: User
  author?: User
  booking?: Booking | null
  services?: OrderServiceLine[]
  parts?: OrderPartLine[]
  photos?: OrderPhoto[]
  history?: OrderHistoryItem[]
  actions?: OrderActions
}

export interface OrderActions {
  transitions: OrderStatus[]
  canEditItems: boolean
  canUploadPhoto: boolean
  canDeletePhoto: boolean
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  limit: number
  pages: number
}

export interface AuthResponse {
  token: string
  user: User
}
