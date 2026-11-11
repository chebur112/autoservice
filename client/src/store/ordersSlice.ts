import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { getErrorMessage } from '../api/client'
import * as ordersApi from '../api/orders'
import type { Order, OrderStatus } from '../types'
import type { RootState } from './index'

export interface OrdersFilters {
  status: OrderStatus | ''
  active: boolean
  masterId: string
  dateFrom: string
  dateTo: string
}

interface OrdersState {
  items: Order[]
  total: number
  pages: number
  page: number
  filters: OrdersFilters
  loading: boolean
  error: string | null
}

const initialState: OrdersState = {
  items: [],
  total: 0,
  pages: 0,
  page: 1,
  filters: { status: '', active: false, masterId: '', dateFrom: '', dateTo: '' },
  loading: false,
  error: null,
}

export const fetchOrders = createAsyncThunk<
  Awaited<ReturnType<typeof ordersApi.getOrders>>,
  void,
  { state: RootState; rejectValue: string }
>('orders/fetch', async (_, { getState, rejectWithValue }) => {
  const { filters, page } = getState().orders
  try {
    return await ordersApi.getOrders({
      page,
      limit: 10,
      status: filters.status || undefined,
      active: filters.active || undefined,
      masterId: filters.masterId ? Number(filters.masterId) : undefined,
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo ? `${filters.dateTo}T23:59:59` : undefined,
    })
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<Partial<OrdersFilters>>) {
      state.filters = { ...state.filters, ...action.payload }
      state.page = 1
    },
    resetFilters(state) {
      state.filters = initialState.filters
      state.page = 1
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase('auth/loggedOut', () => initialState)
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload.items
        state.total = action.payload.total
        state.pages = action.payload.pages
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload ?? 'Не удалось загрузить заказы'
      })
  },
})

export const { setFilters, resetFilters, setPage } = ordersSlice.actions
export default ordersSlice.reducer
