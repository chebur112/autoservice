import { useState } from 'react'
import { getErrorMessage } from '../api/client'
import { useNotice } from '../components/notice/NoticeContext'

export function useAction() {
  const notice = useNotice()
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<unknown>, successText?: string) {
    setBusy(true)
    try {
      await action()
      if (successText) {
        notice.success(successText)
      }
      return true
    } catch (error) {
      notice.error(getErrorMessage(error))
      return false
    } finally {
      setBusy(false)
    }
  }

  return { busy, run }
}
