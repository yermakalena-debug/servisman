import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/auth/AuthContext'
import { RequireAuth } from '@/auth/RequireAuth'
import { LoginPage } from '@/pages/LoginPage'
import { PointsPage } from '@/pages/PointsPage'
import { PointDetailPage } from '@/pages/PointDetailPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // retry отключён: в StrictMode (React 19) фоновый retry-таймер обрывается при
      // размонтировании/повторном монтировании и запрос зависает в статусе "pending"
      // навсегда. Плюс для этого приложения быстрый явный отказ полезнее тихих ретраев.
      retry: false,
      staleTime: 30_000,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/points"
              element={
                <RequireAuth>
                  <PointsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/points/:id"
              element={
                <RequireAuth>
                  <PointDetailPage />
                </RequireAuth>
              }
            />
            <Route path="*" element={<Navigate to="/points" replace />} />
          </Routes>
        </HashRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
