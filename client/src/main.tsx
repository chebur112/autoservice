import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { setUnauthorizedHandler } from './api/client'
import { App } from './App'
import { ConfirmProvider } from './components/confirm/ConfirmProvider'
import { NoticeProvider } from './components/notice/NoticeProvider'
import { store } from './store'
import { logout } from './store/authSlice'
import '@fontsource-variable/overpass'
import './styles/global.css'

setUnauthorizedHandler(() => store.dispatch(logout()))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <NoticeProvider>
          <ConfirmProvider>
            <App />
          </ConfirmProvider>
        </NoticeProvider>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
