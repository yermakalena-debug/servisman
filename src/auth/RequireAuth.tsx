import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isDeviceServicer } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isDeviceServicer) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
        <p className="text-lg font-semibold text-navy-900">Нет доступа</p>
        <p className="text-sm text-slate-500">
          Это приложение предназначено только для сервисменов (роль «Пользователь, обслуживающий устройства»).
        </p>
      </div>
    )
  }

  return <>{children}</>
}
