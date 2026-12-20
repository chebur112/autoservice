import { createContext, useContext } from 'react'

export interface NoticeApi {
  success: (text: string) => void
  error: (text: string) => void
}

export const NoticeContext = createContext<NoticeApi>({ success: () => {}, error: () => {} })

export function useNotice() {
  return useContext(NoticeContext)
}
