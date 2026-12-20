import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store'

export function PrivateRoute() {
  const user = useAppSelector((state) => state.auth.user)
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
