import { apiRequest } from './http'
import { ADMIN_WEB_PREFIX, API_BASE_URL } from './config'
import { mockGetBalances, mockGetSalePoints, mockLogin, mockMoveBalanceToStorage } from './mock'
import type {
  LoginDto,
  LoginRequestDto,
  PageDto,
  ProductBalanceDto,
  ProductBalanceMovementRequestDto,
  SalePointDto,
  StorageTypeName,
  ProductBalanceTypeName,
} from './types'

// Демо-режим включается автоматически, пока не задан реальный адрес бэкенда
// (VITE_API_BASE_URL) — так приложение можно кликабельно показать без backend/Lovable.
export const IS_MOCK_MODE = !API_BASE_URL

export function login(payload: LoginRequestDto): Promise<LoginDto> {
  if (IS_MOCK_MODE) return mockLogin(payload)
  return apiRequest<LoginDto>(`${ADMIN_WEB_PREFIX}/auth/login`, {
    method: 'POST',
    body: payload,
    auth: false,
  })
}

export function logout(): Promise<void> {
  if (IS_MOCK_MODE) return Promise.resolve()
  return apiRequest<void>(`${ADMIN_WEB_PREFIX}/auth/logout`, { method: 'POST' })
}

export function getSalePoints(params?: { page?: number; size?: number }): Promise<PageDto<SalePointDto>> {
  if (IS_MOCK_MODE) return mockGetSalePoints()
  return apiRequest<PageDto<SalePointDto>>(`${ADMIN_WEB_PREFIX}/sale-points`, {
    query: { page: params?.page ?? 1, size: params?.size ?? 50 },
  })
}

export function getBalances(params?: {
  storageTypes?: StorageTypeName[]
  balanceTypes?: ProductBalanceTypeName[]
  daysBeforeExpiration?: number
  page?: number
  size?: number
}): Promise<PageDto<ProductBalanceDto>> {
  if (IS_MOCK_MODE) return mockGetBalances({ storageTypes: params?.storageTypes })
  return apiRequest<PageDto<ProductBalanceDto>>(`${ADMIN_WEB_PREFIX}/balances`, {
    query: {
      storageTypes: params?.storageTypes,
      balanceTypes: params?.balanceTypes,
      daysBeforeExpiration: params?.daysBeforeExpiration,
      page: params?.page ?? 1,
      size: params?.size ?? 100,
    },
  })
}

// TODO(api): контракт запроса перемещения (moveToStorage) не подтверждён по коду —
// перепроверить payload на реальном бэкенде и поправить types.ts/endpoints.ts.
export function moveBalanceToStorage(
  productBalanceId: string,
  payload: ProductBalanceMovementRequestDto,
): Promise<ProductBalanceDto> {
  if (IS_MOCK_MODE) return mockMoveBalanceToStorage(productBalanceId, payload)
  return apiRequest<ProductBalanceDto>(`${ADMIN_WEB_PREFIX}/balances/${productBalanceId}/movements`, {
    method: 'POST',
    body: payload,
  })
}
