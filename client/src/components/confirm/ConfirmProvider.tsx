import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { FormField } from '../FormField'
import { ConfirmContext, type ConfirmOptions } from './ConfirmContext'
import styles from './ConfirmProvider.module.css'

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const resolver = useRef<((value: string | null) => void) | null>(null)
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const [value, setValue] = useState('')
  const titleId = useId()

  const confirm = useCallback(
    (next: ConfirmOptions) =>
      new Promise<string | null>((resolve) => {
        resolver.current = resolve
        setValue('')
        setOptions(next)
      }),
    [],
  )

  useEffect(() => {
    if (options && !dialogRef.current?.open) {
      dialogRef.current?.showModal()
    }
  }, [options])

  function close(result: string | null) {
    resolver.current?.(result)
    resolver.current = null
    dialogRef.current?.close()
    setOptions(null)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (options?.inputLabel && !value.trim()) {
      return
    }
    close(value.trim())
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault()
          close(null)
        }}
      >
        {options && (
          <form className={styles.form} onSubmit={submit}>
            <h2 id={titleId}>{options.title}</h2>
            {options.message && <p className={styles.message}>{options.message}</p>}
            {options.inputLabel && (
              <FormField label={options.inputLabel}>
                <textarea
                  rows={3}
                  maxLength={255}
                  required
                  autoFocus
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </FormField>
            )}
            <div className={styles.buttons}>
              <button type="button" className="secondary" onClick={() => close(null)}>
                Отмена
              </button>
              <button
                type="submit"
                className={options.danger ? 'danger' : undefined}
                disabled={Boolean(options.inputLabel) && !value.trim()}
              >
                {options.confirmLabel}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </ConfirmContext.Provider>
  )
}
