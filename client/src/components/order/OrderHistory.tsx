import type { OrderHistoryItem } from '../../types'
import { formatDateTime, fullName } from '../../utils/format'
import { StatusBadge } from '../StatusBadge'

export function OrderHistory({ history }: { history: OrderHistoryItem[] }) {
  return (
    <section className="stack">
      <h2>История статусов</h2>
      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Когда</th>
              <th>Статус</th>
              <th>Кто изменил</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id}>
                <td className="nowrap">{formatDateTime(item.changed_at)}</td>
                <td>
                  <StatusBadge kind="order" status={item.status} />
                </td>
                <td>{fullName(item.author)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
