import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { NoticeContext } from './NoticeContext'
import styles from './NoticeProvider.module.css'

interface Notice {
  text: string
  kind: 'success' | 'error'
}

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((text: string, kind: Notice['kind']) => {
    window.clearTimeout(timer.current)
    setNotice({ text, kind })
    timer.current = window.setTimeout(() => setNotice(null), 4000)
  }, [])

  const api = useMemo(
    () => ({
      success: (text: string) => show(text, 'success'),
      error: (text: string) => show(text, 'error'),
    }),
    [show],
  )

  return (
    <NoticeContext.Provider value={api}>
      {children}
      {notice && (
        <div className={`${styles.notice} ${styles[notice.kind]}`} role="status" aria-live="polite">
          <span>{notice.text}</span>
          <button type="button" className={styles.close} aria-label="Закрыть" onClick={() => setNotice(null)}>
            ×
          </button>
        </div>
      )}
    </NoticeContext.Provider>
  )
}
