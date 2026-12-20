import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as authApi from '../api/auth'
import { getErrorMessage, TOKEN_KEY } from '../api/client'
import type { User } from '../types'
import type { AppDispatch } from './index'

interface AuthState {
  user: User | null
  status: 'checking' | 'ready'
}

const initialState: AuthState = {
  user: null,
  status: localStorage.getItem(TOKEN_KEY) ? 'checking' : 'ready',
}

export const restoreSession = createAsyncThunk('auth/restore', async () => authApi.getMe())

export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }: { username: string; password: string }, { rejectWithValue }) => {
    try {
      const { token, user } = await authApi.login(username, password)
      localStorage.setItem(TOKEN_KEY, token)
      return user
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const register = createAsyncThunk(
  'auth/register',
  async (data: authApi.RegisterData, { rejectWithValue }) => {
    try {
      const { token, user } = await authApi.register(data)
      localStorage.setItem(TOKEN_KEY, token)
      return user
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut(state) {
      state.user = null
      state.status = 'ready'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = 'ready'
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null
        state.status = 'ready'
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload
      })
  },
})

export function logout() {
  return (dispatch: AppDispatch) => {
    localStorage.removeItem(TOKEN_KEY)
    dispatch(authSlice.actions.loggedOut())
  }
}

export default authSlice.reducer
