import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AdminPartsPage } from './pages/AdminPartsPage'
import { AdminServicesPage } from './pages/AdminServicesPage'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { BookingsPage } from './pages/BookingsPage'
import { CarsPage } from './pages/CarsPage'
import { ClientsPage } from './pages/ClientsPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MessagePage } from './pages/MessagePage'
import { OrderNewPage } from './pages/OrderNewPage'
import { OrderPage } from './pages/OrderPage'
import { OrdersPage } from './pages/OrdersPage'
import { PartsPage } from './pages/PartsPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { ServicesPage } from './pages/ServicesPage'
import { PrivateRoute } from './routes/PrivateRoute'
import { RoleRoute } from './routes/RoleRoute'
import { useAppDispatch, useAppSelector } from './store'
import { restoreSession } from './store/authSlice'

export function App() {
  const dispatch = useAppDispatch()
  const status = useAppSelector((state) => state.auth.status)

  useEffect(() => {
    if (status === 'checking') {
      void dispatch(restoreSession())
    }
  }, [dispatch, status])

  if (status === 'checking') {
    return <p className="muted">Загрузка…</p>
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/parts" element={<PartsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<PrivateRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderPage />} />
        </Route>
        <Route element={<RoleRoute roles={['client']} />}>
          <Route path="/cars" element={<CarsPage />} />
        </Route>
        <Route element={<RoleRoute roles={['client', 'receptionist', 'admin']} />}>
          <Route path="/bookings" element={<BookingsPage />} />
        </Route>
        <Route element={<RoleRoute roles={['receptionist', 'admin']} />}>
          <Route path="/orders/new" element={<OrderNewPage />} />
          <Route path="/clients" element={<ClientsPage />} />
        </Route>
        <Route element={<RoleRoute roles={['admin']} />}>
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/services" element={<AdminServicesPage />} />
          <Route path="/admin/parts" element={<AdminPartsPage />} />
        </Route>

        <Route path="/forbidden" element={<MessagePage title="Нет доступа" text="Эта страница недоступна для вашей роли." />} />
        <Route path="*" element={<MessagePage title="Страница не найдена" text="Проверьте адрес или вернитесь на главную." />} />
      </Route>
    </Routes>
  )
}
