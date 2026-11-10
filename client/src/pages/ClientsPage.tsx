import { useState, type FormEvent } from 'react'
import { createClient, getUsers, updateClient } from '../api/users'
import { CarsManager } from '../components/CarsManager'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { Pagination } from '../components/Pagination'
import { UserFields } from '../components/UserFields'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import type { User } from '../types'
import { cleanUser, EMPTY_USER } from '../utils/emptyUser'
import { formatPhone, fullName } from '../utils/format'
import { validateUser, type UserErrors } from '../utils/validateUser'

export function ClientsPage() {
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState({ search: '', page: 1 })
  const [selected, setSelected] = useState<User | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const { data, loading, error, reload } = useLoad(
    () => getUsers({ role: 'client', search: query.search || undefined, page: query.page, limit: 10 }),
    [query],
  )

  function find(event: FormEvent) {
    event.preventDefault()
    setQuery({ search: search.trim(), page: 1 })
  }

  return (
    <div className="stack">
      <h1>Клиенты</h1>
      <form className="filters" onSubmit={find}>
        <FormField label="ФИО или логин">
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
        </FormField>
        <div className="actions">
          <button type="submit">Найти</button>
          <button type="button" className="secondary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Скрыть форму' : 'Зарегистрировать клиента'}
          </button>
        </div>
      </form>

      {showForm && (
        <ClientForm
          onSaved={(client) => {
            setShowForm(false)
            setSelected(client)
            reload()
          }}
        />
      )}

      {editing && (
        <section className="stack">
          <h2>Данные клиента: {fullName(editing)}</h2>
          <ClientForm
            key={editing.id}
            client={editing}
            onCancel={() => setEditing(null)}
            onSaved={(client) => {
              setEditing(null)
              if (selected?.id === client.id) {
                setSelected(client)
              }
              reload()
            }}
          />
        </section>
      )}

      <LoadState loading={loading} error={error} empty={data?.items.length === 0} emptyText="Клиенты не найдены" />
      {data && data.items.length > 0 && (
        <>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>ФИО</th>
                  <th>Логин</th>
                  <th>Телефон</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.items.map((client) => (
                  <tr key={client.id}>
                    <td>{fullName(client)}</td>
                    <td>{client.username}</td>
                    <td className="nowrap">{formatPhone(client.phone)}</td>
                    <td>
                      <div className="actions">
                        <button type="button" className="secondary" onClick={() => setSelected(client)}>
                          Автомобили
                        </button>
                        <button type="button" className="secondary" onClick={() => setEditing(client)}>
                          Изменить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setQuery({ ...query, page })} />
        </>
      )}

      {selected && (
        <section className="stack">
          <h2>Автомобили клиента: {fullName(selected)}</h2>
          <CarsManager key={selected.id} userId={selected.id} canAdd />
        </section>
      )}
    </div>
  )
}

interface ClientFormProps {
  client?: User
  onSaved: (client: User) => void
  onCancel?: () => void
}

function ClientForm({ client, onSaved, onCancel }: ClientFormProps) {
  const [form, setForm] = useState(
    client
      ? { ...EMPTY_USER, username: client.username, firstname: client.firstname, lastname: client.lastname, middlename: client.middlename ?? '', phone: client.phone }
      : EMPTY_USER,
  )
  const [errors, setErrors] = useState<UserErrors>({})
  const { busy, run } = useAction()

  async function submit(event: FormEvent) {
    event.preventDefault()
    const data = cleanUser(form)
    const found = validateUser(data, !client)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    const result: { client?: User } = {}
    await run(
      async () => {
        const { password, ...profile } = data
        result.client = client ? await updateClient(client.id, profile) : await createClient({ ...profile, password })
      },
      client ? 'Данные клиента сохранены' : 'Клиент зарегистрирован',
    )
    if (result.client) {
      onSaved(result.client)
    }
  }

  return (
    <form className="card formGrid" onSubmit={submit} noValidate>
      <UserFields value={form} errors={errors} onChange={setForm} hidePassword={Boolean(client)} />
      <div className="actions">
        <button type="submit" disabled={busy}>
          {client ? 'Сохранить' : 'Зарегистрировать'}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  )
}
