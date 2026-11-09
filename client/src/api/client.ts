import axios from 'axios'

export const TOKEN_KEY = 'token'

export const api = axios.create({ baseURL: '/api' })

let onUnauthorized = () => {}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.headers.Authorization) {
      onUnauthorized()
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Сервер недоступен. Проверьте, что он запущен'
    }
    const message = (error.response.data as { message?: string | string[] } | undefined)?.message
    if (Array.isArray(message)) {
      return message.join('. ')
    }
    if (message) {
      return message
    }
  }
  return 'Что-то пошло не так. Попробуйте ещё раз'
}
