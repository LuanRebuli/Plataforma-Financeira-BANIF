import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import LoginPage from './pages/Login'
import GerenteDashboardPage from './pages/gerente/Dashboard'
import ClienteDashboardPage from './pages/cliente/Dashboard'
import ClienteStatementPage from './pages/cliente/Statement'
import './App.css'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/gerente"
          element={
            <PrivateRoute allowedRoles={['gerente']}>
              <GerenteDashboardPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/cliente"
          element={
            <PrivateRoute allowedRoles={['cliente']}>
              <ClienteDashboardPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/cliente/extrato"
          element={
            <PrivateRoute allowedRoles={['cliente']}>
              <ClienteStatementPage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  )
}
