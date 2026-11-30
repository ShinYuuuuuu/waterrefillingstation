import { Navigate } from 'react-router-dom'
import { useAuthContext } from '@/contexts/auth-context'
import { LoadingSpinner } from '@/components/ui/loading-spinner'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles?: string[]
}

export function ProtectedRoute({
  children,
  requiredRoles,
}: ProtectedRouteProps) {
  const { isLoading, user } = useAuthContext()

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (requiredRoles && requiredRoles.length > 0 && user) {
    const userRole = typeof user.role === 'string' ? user.role.toLowerCase() : ''
    const hasAccess = requiredRoles.some((role) => role.toLowerCase() === userRole)
    if (!hasAccess) {
      return <Navigate to="/unauthorized" replace />
    }
  }

  return <>{children}</>
}
