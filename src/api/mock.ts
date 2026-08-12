// Демо-режим: моковые данные вместо реального бэкенда kaspay.
// Включается автоматически, если VITE_API_BASE_URL не задан (см. endpoints.ts).
// Позволяет кликабельно пройти весь сценарий сервисмена без бэкенда и без Lovable.

import type {
  LoginDto,
  LoginRequestDto,
  PageDto,
  ProductBalanceDto,
  ProductBalanceMovementRequestDto,
  SalePointDto,
} from './types'

function delay<T>(value: T, ms = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

function uuid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

const MOCK_POINTS: SalePointDto[] = [
  { id: 'point-1', name: 'Точка №1', address: 'г. Минск, пр. Независимости, 15', type: 'Холодильник', status: 'Активна' },
  { id: 'point-2', name: 'Точка №2', address: 'г. Минск, ул. Сурганова, 28', type: 'Снековый автомат', status: 'Активна' },
  { id: 'point-3', name: 'Точка №3', address: 'г. Минск, ул. Притыцкого, 62', type: 'Кофемашина', status: 'Внимание' },
  { id: 'point-4', name: 'Точка №4', address: 'г. Брест, ул. Советская, 10', type: 'Холодильник', status: 'Активна' },
]

const PRODUCTS = [
  { id: 'prod-cola', name: 'Coca-Cola 0.5л' },
  { id: 'prod-snickers', name: 'Snickers' },
  { id: 'prod-redbull', name: 'Red Bull 250мл' },
  { id: 'prod-pepsi', name: 'Pepsi 0.5л' },
  { id: 'prod-sprite', name: 'Sprite 0.5л' },
]

// Остатки на точках — часть товаров занулена, чтобы сработал бейдж «пополнить».
let salePointBalances: ProductBalanceDto[] = [
  bal('point-1', 'prod-cola', 2),
  bal('point-1', 'prod-snickers', 0),
  bal('point-1', 'prod-redbull', 1),
  bal('point-2', 'prod-cola', 5),
  bal('point-2', 'prod-pepsi', 4),
  bal('point-3', 'prod-sprite', 0),
  bal('point-3', 'prod-cola', 3),
  bal('point-4', 'prod-snickers', 6),
  bal('point-4', 'prod-redbull', 2),
]

// Складской остаток сервисмена — источник для пополнения точек.
const warehouseBalances: ProductBalanceDto[] = PRODUCTS.map((p) => ({
  id: `wh-${p.id}`,
  type: { type: 'WAREHOUSE' },
  product: p,
  storageAmount: { amount: 30 },
}))

function bal(pointId: string, productId: string, amount: number): ProductBalanceDto {
  const product = PRODUCTS.find((p) => p.id === productId)!
  return {
    id: `sp-${pointId}-${productId}`,
    type: { type: 'SALE_POINT' },
    product,
    salePoint: { id: pointId },
    storageAmount: { amount },
  }
}

export function mockLogin(payload: LoginRequestDto): Promise<LoginDto> {
  const isBusinessUser = payload.login.trim().toLowerCase() === 'admin'
  return delay({
    accessToken: uuid(),
    accessTokenExpiredAt: new Date(Date.now() + 3600_000).toISOString(),
    refreshToken: uuid(),
    role: isBusinessUser
      ? { name: 'Бизнес пользователь', type: 'BUSINESS_USER' }
      : { name: 'Пользователь, обслуживающий устройства', type: 'DEVICE_SERVICER' },
  })
}

export function mockGetSalePoints(): Promise<PageDto<SalePointDto>> {
  return delay({ content: MOCK_POINTS })
}

export function mockGetBalances(params?: { storageTypes?: string[] }): Promise<PageDto<ProductBalanceDto>> {
  const types = params?.storageTypes ?? []
  const content = types.includes('WAREHOUSE') ? warehouseBalances : salePointBalances
  return delay({ content })
}

export function mockMoveBalanceToStorage(
  warehouseBalanceId: string,
  payload: ProductBalanceMovementRequestDto,
): Promise<ProductBalanceDto> {
  const warehouseBalance = warehouseBalances.find((b) => b.id === warehouseBalanceId)
  if (!warehouseBalance || !payload.targetSalePointId) {
    return Promise.reject(new Error('Демо: не найден складской остаток для перемещения'))
  }
  const productId = warehouseBalance.product.id
  const existing = salePointBalances.find(
    (b) => b.salePoint?.id === payload.targetSalePointId && b.product.id === productId,
  )
  if (existing) {
    existing.storageAmount = { amount: (existing.storageAmount.amount ?? 0) + payload.quantity }
  } else {
    salePointBalances = [...salePointBalances, bal(payload.targetSalePointId, productId, payload.quantity)]
  }
  return delay(existing ?? salePointBalances[salePointBalances.length - 1])
}
