import { useState, type FormEvent } from 'react'
import { FormField } from '../FormField'

interface Props {
  initial: string | null
  busy: boolean
  onSave: (diagnosis: string) => void
}

export function DiagnosisForm({ initial, busy, onSave }: Props) {
  const [text, setText] = useState(initial ?? '')

  function submit(event: FormEvent) {
    event.preventDefault()
    onSave(text)
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <FormField label="Заключение мастера: что обнаружено и почему нужны работы">
        <textarea rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
      </FormField>
      <div className="actions">
        <button type="submit" disabled={busy || text.trim() === (initial ?? '')}>
          Сохранить заключение
        </button>
      </div>
    </form>
  )
}
