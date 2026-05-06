import { Navigate, useLocation } from 'react-router-dom'
import { useAuth, type UserRole } from '../contexts/AuthContext'

type PrivateRouteProps = {
  children: React.ReactNode
  allowedRoles?: UserRole[]
}

export default function PrivateRoute({ children, allowedRoles }: PrivateRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="app-shell" />
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role}`} replace />
  }

  return <>{children}</>
}
