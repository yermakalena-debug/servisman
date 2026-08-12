import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { LogOut, MapPin, ChevronRight, AlertCircle } from 'lucide-react'
import { getSalePoints, getBalances, IS_MOCK_MODE } from '@/api/endpoints'
import { unwrapPage, getStorageAmount } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { Card } from '@/components/ui/card'

export function PointsPage() {
  const { logout } = useAuth()

  const pointsQuery = useQuery({
    queryKey: ['sale-points'],
    queryFn: () => getSalePoints({ size: 100 }),
  })

  // Остатки на точках — используются для простого индикатора "нужно пополнение".
  // TODO(api): уточнить, есть ли на бэкенде более точный признак нехватки (матрица/планограмма).
  const balancesQuery = useQuery({
    queryKey: ['balances', 'sale-point'],
    queryFn: () => getBalances({ storageTypes: ['SALE_POINT'] }),
  })

  const points = unwrapPage(pointsQuery.data)
  const balances = unwrapPage(balancesQuery.data)

  const lowStockPointIds = new Set(
    balances.filter((b) => getStorageAmount(b.storageAmount) <= 0 && b.salePoint?.id).map((b) => b.salePoint!.id),
  )

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between bg-navy-900 px-4 py-4 text-white">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-300">KAS-PAY</p>
          <h1 className="text-lg font-semibold">Мои точки</h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-slate-300 hover:bg-navy-800 hover:text-white"
        >
          <LogOut size={16} />
          Выйти
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4">
        {IS_MOCK_MODE && (
          <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
            Демо-режим: показаны моковые данные, не реальный бэкенд.
          </p>
        )}
        {pointsQuery.isLoading && <p className="text-sm text-slate-500">Загрузка точек…</p>}
        {pointsQuery.isError && (
          <p className="text-sm text-red-600">Не удалось загрузить точки. Проверьте соединение с сервером.</p>
        )}

        <ul className="flex flex-col gap-2">
          {points.map((point) => (
            <li key={point.id}>
              <Link to={`/points/${point.id}`}>
                <Card className="flex items-center gap-3 p-4 active:bg-slate-50">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <MapPin size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-navy-900">{point.name ?? point.id}</p>
                    <p className="truncate text-sm text-slate-500">{point.address ?? '—'}</p>
                  </div>
                  {lowStockPointIds.has(point.id) && (
                    <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                      <AlertCircle size={12} />
                      пополнить
                    </span>
                  )}
                  <ChevronRight size={18} className="shrink-0 text-slate-400" />
                </Card>
              </Link>
            </li>
          ))}
        </ul>

        {!pointsQuery.isLoading && !pointsQuery.isError && points.length === 0 && (
          <p className="mt-8 text-center text-sm text-slate-500">Точек пока нет.</p>
        )}
      </main>
    </div>
  )
}
