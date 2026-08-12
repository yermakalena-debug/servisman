import { useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Truck } from 'lucide-react'
import { getBalances, getSalePoints, moveBalanceToStorage } from '@/api/endpoints'
import { unwrapPage, getStorageAmount, type ProductBalanceDto } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

export function PointDetailPage() {
  const { id: pointId } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [toDeliver, setToDeliver] = useState<Record<string, number>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  const pointsQuery = useQuery({
    queryKey: ['sale-points'],
    queryFn: () => getSalePoints({ size: 100 }),
  })
  const point = unwrapPage(pointsQuery.data).find((p) => p.id === pointId)

  const pointBalancesQuery = useQuery({
    queryKey: ['balances', 'sale-point', pointId],
    queryFn: () => getBalances({ storageTypes: ['SALE_POINT'] }),
    enabled: !!pointId,
  })

  // Складской остаток сервисмена по товару — источник для перемещения на точку.
  // TODO(api): если на складе несколько партий одного товара, сейчас берётся первая —
  // проверить на реальных данных, нужна ли более точная логика выбора партии.
  const warehouseBalancesQuery = useQuery({
    queryKey: ['balances', 'warehouse'],
    queryFn: () => getBalances({ storageTypes: ['WAREHOUSE'] }),
  })

  const rows = useMemo(() => {
    const pointBalances = unwrapPage(pointBalancesQuery.data).filter((b) => b.salePoint?.id === pointId)
    const warehouseBalances = unwrapPage(warehouseBalancesQuery.data)
    const warehouseByProduct = new Map<string, ProductBalanceDto>()
    for (const b of warehouseBalances) {
      if (!warehouseByProduct.has(b.product.id)) warehouseByProduct.set(b.product.id, b)
    }
    return pointBalances.map((balance) => ({
      balance,
      warehouseBalance: warehouseByProduct.get(balance.product.id),
      current: getStorageAmount(balance.storageAmount),
    }))
  }, [pointBalancesQuery.data, warehouseBalancesQuery.data, pointId])

  const submitMutation = useMutation({
    mutationFn: async () => {
      const entries = Object.entries(toDeliver).filter(([, qty]) => qty > 0)
      for (const [productId, quantity] of entries) {
        const row = rows.find((r) => r.balance.product.id === productId)
        const warehouseBalanceId = row?.warehouseBalance?.id
        if (!warehouseBalanceId) {
          throw new Error(`Нет складского остатка для товара «${row?.balance.product.name ?? productId}»`)
        }
        await moveBalanceToStorage(warehouseBalanceId, {
          quantity,
          targetSalePointId: pointId,
        })
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['balances'] })
      navigate('/points')
    },
    onError: (err) => {
      setSubmitError(err instanceof Error ? err.message : 'Не удалось сохранить пополнение')
    },
  })

  const isLoading = pointBalancesQuery.isLoading || warehouseBalancesQuery.isLoading
  const isError = pointBalancesQuery.isError || warehouseBalancesQuery.isError
  const hasChanges = Object.values(toDeliver).some((qty) => qty > 0)

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 bg-navy-900 px-4 py-4 text-white">
        <Link to="/points" className="rounded-lg p-1 hover:bg-navy-800">
          <ArrowLeft size={20} />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{point?.name ?? 'Точка продаж'}</p>
          <p className="truncate text-sm text-slate-300">{point?.address ?? '—'}</p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4">
        {isLoading && <p className="text-sm text-slate-500">Загрузка остатков…</p>}
        {isError && (
          <p className="text-sm text-red-600">Не удалось загрузить остатки. Проверьте соединение с сервером.</p>
        )}
        {!isLoading && !isError && rows.length === 0 && (
          <p className="text-sm text-slate-500">
            Для этой точки пока нет отслеживаемых товаров, либо данные ещё не загружены.
          </p>
        )}

        <div className="flex flex-col gap-2">
          {rows.map(({ balance, current, warehouseBalance }) => (
            <Card key={balance.id} className="flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-navy-900">{balance.product.name ?? balance.product.id}</p>
                <p className="text-sm text-slate-500">
                  На точке: <span className="font-medium text-navy-900">{current}</span>
                  {!warehouseBalance && <span className="ml-2 text-amber-600">нет на складе</span>}
                </p>
              </div>
              <Input
                type="number"
                min={0}
                inputMode="numeric"
                className="w-20 text-center"
                placeholder="0"
                value={toDeliver[balance.product.id] ?? ''}
                onChange={(e) =>
                  setToDeliver((prev) => ({
                    ...prev,
                    [balance.product.id]: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
              />
            </Card>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-3">
        {submitError && <p className="mb-2 text-sm text-red-600">{submitError}</p>}
        <Button
          variant="brand"
          size="lg"
          className="w-full"
          disabled={!hasChanges || submitMutation.isPending}
          onClick={() => {
            setSubmitError(null)
            submitMutation.mutate()
          }}
        >
          <Truck size={18} />
          {submitMutation.isPending ? 'Сохраняем…' : 'Подтвердить пополнение'}
        </Button>
      </footer>
    </div>
  )
}
