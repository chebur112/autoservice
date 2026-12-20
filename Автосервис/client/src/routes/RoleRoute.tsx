import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store'
import type { Role } from '../types'

export function RoleRoute({ roles }: { roles: Role[] }) {
  const user = useAppSelector((state) => state.auth.user)
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (!roles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />
  }
  return <Outlet />
}
