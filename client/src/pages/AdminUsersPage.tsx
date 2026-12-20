import { useState, type FormEvent } from 'react'
import { createUser, deleteUser, getUsers, updateUser } from '../api/users'
import { useConfirm } from '../components/confirm/ConfirmContext'
import { FormField } from '../components/FormField'
import { LoadState } from '../components/LoadState'
import { Pagination } from '../components/Pagination'
import { UserFields } from '../components/UserFields'
import { ROLE_LABELS } from '../constants/labels'
import { useAction } from '../hooks/useAction'
import { useLoad } from '../hooks/useLoad'
import { useAppSelector } from '../store'
import type { Role, User } from '../types'
import { cleanUser, EMPTY_USER } from '../utils/emptyUser'
import { formatPhone, fullName } from '../utils/format'
import { validateUser, type UserErrors } from '../utils/validateUser'

const ROLES = Object.keys(ROLE_LABELS) as Role[]

export function AdminUsersPage() {
  const me = useAppSelector((state) => state.auth.user)!
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState({ role: '' as Role | '', search: '', page: 1 })
  const { data, loading, error, reload } = useLoad(
    () => getUsers({ role: query.role || undefined, search: query.search || undefined, page: query.page }),
    [query],
  )
  const { busy, run } = useAction()
  const confirm = useConfirm()

  async function changeRole(user: User, role: Role) {
    const answer = await confirm({
      title: 'Сменить роль?',
      message: `${user.username}: «${ROLE_LABELS[user.role]}» → «${ROLE_LABELS[role]}». Права изменятся сразу.`,
      confirmLabel: 'Сменить роль',
    })
    if (answer !== null) {
      if (await run(() => updateUser(user.id, { role }), 'Роль изменена')) {
        reload()
      }
    }
  }

  async function remove(user: User) {
    const answer = await confirm({
      title: `Удалить пользователя ${user.username}?`,
      message: 'Действие нельзя отменить.',
      confirmLabel: 'Удалить',
      danger: true,
    })
    if (answer !== null) {
      if (await run(() => deleteUser(user.id), 'Пользователь удалён')) {
        reload()
      }
    }
  }

  function find(event: FormEvent) {
    event.preventDefault()
    setQuery({ ...query, search: search.trim(), page: 1 })
  }

  return (
    <div className="stack">
      <h1>Пользователи</h1>
      <CreateUserForm onCreated={reload} />

      <form className="filters" onSubmit={find}>
        <FormField label="ФИО или логин">
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
        </FormField>
        <FormField label="Роль">
          <select value={query.role} onChange={(e) => setQuery({ ...query, role: e.target.value as Role | '', page: 1 })}>
            <option value="">Все</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </FormField>
        <button type="submit">Найти</button>
      </form>

      <LoadState loading={loading} error={error} empty={data?.items.length === 0} emptyText="Никого не найдено" />
      {data && data.items.length > 0 && (
        <>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>ФИО</th>
                  <th>Логин</th>
                  <th>Телефон</th>
                  <th>Роль</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.items.map((user) => (
                  <tr key={user.id}>
                    <td>{fullName(user)}</td>
                    <td>{user.username}</td>
                    <td className="nowrap">{formatPhone(user.phone)}</td>
                    <td>
                      <select
                        aria-label={`Роль пользователя ${user.username}`}
                        value={user.role}
                        disabled={busy || user.id === me.id}
                        onChange={(e) => changeRole(user, e.target.value as Role)}
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {ROLE_LABELS[role]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      {user.id !== me.id && (
                        <button type="button" className="danger" disabled={busy} onClick={() => remove(user)}>
                          Удалить
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setQuery({ ...query, page })} />
        </>
      )}
    </div>
  )
}

function CreateUserForm({ onCreated }: { onCreated: () => void }) {
  const [form, setForm] = useState(EMPTY_USER)
  const [role, setRole] = useState<Role>('master')
  const [errors, setErrors] = useState<UserErrors>({})
  const { busy, run } = useAction()

  async function submit(event: FormEvent) {
    event.preventDefault()
    const data = cleanUser(form)
    const found = validateUser(data)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    if (await run(() => createUser({ ...data, role }), 'Пользователь создан')) {
      setForm(EMPTY_USER)
      onCreated()
    }
  }

  return (
    <form className="card formGrid" onSubmit={submit} noValidate>
      <UserFields value={form} errors={errors} onChange={setForm} />
      <FormField label="Роль">
        <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
          {ROLES.map((item) => (
            <option key={item} value={item}>
              {ROLE_LABELS[item]}
            </option>
          ))}
        </select>
      </FormField>
      <button type="submit" disabled={busy}>
        Создать пользователя
      </button>
    </form>
  )
}
