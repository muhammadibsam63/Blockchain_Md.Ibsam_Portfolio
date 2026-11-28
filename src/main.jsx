import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { PortfolioProvider } from './context/PortfolioContext'
import { AdminProvider } from './context/AdminContext'
import { ToastProvider } from './components/common/Toast'
import './styles/styles.css'
import './styles/identity.css'
import './styles/admin.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <PortfolioProvider>
        <AdminProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </AdminProvider>
      </PortfolioProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
