import { Link } from 'react-router-dom'
import { CarsManager } from '../components/CarsManager'
import { useAppSelector } from '../store'

export function CarsPage() {
  const user = useAppSelector((state) => state.auth.user)!
  const isClient = user.role === 'client'

  return (
    <>
      <h1>{isClient ? 'Мои автомобили' : 'Автомобили'}</h1>
      {!isClient && (
        <p className="muted">
          Новый автомобиль клиента добавляется в разделе <Link to="/clients">Клиенты</Link>.
        </p>
      )}
      <CarsManager canAdd={isClient} />
    </>
  )
}
