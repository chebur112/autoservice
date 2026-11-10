import { createContext, useContext } from 'react'

export interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel: string
  danger?: boolean
  inputLabel?: string
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<string | null>

export const ConfirmContext = createContext<ConfirmFn>(() => Promise.resolve(null))

export function useConfirm() {
  return useContext(ConfirmContext)
}
