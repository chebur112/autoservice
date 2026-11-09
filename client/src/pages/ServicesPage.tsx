import { getServices } from '../api/catalog'
import { LoadState } from '../components/LoadState'
import { useLoad } from '../hooks/useLoad'
import { formatPrice } from '../utils/format'

export function ServicesPage() {
  const { data, loading, error } = useLoad(getServices, [])

  return (
    <>
      <h1>Прайс на услуги</h1>
      <LoadState loading={loading} error={error} empty={data?.length === 0} />
      {data && data.length > 0 && (
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Услуга</th>
                <th className="right">Нормо-часы</th>
                <th className="right">Цена</th>
              </tr>
            </thead>
            <tbody>
              {data.map((service) => (
                <tr key={service.id}>
                  <td>{service.name}</td>
                  <td className="right">{service.norm_hours ?? '—'}</td>
                  <td className="right nowrap">{formatPrice(service.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
