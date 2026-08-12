// Типы ниже смоделированы по коду репозитория kaspay (siarhei-sd/kaspay, ветка develop).
// Поля, отмеченные "TODO(api)", не были подтверждены полным просмотром DTO-класса —
// перепроверить по /v3/api-docs (springdoc) реального бэкенда и при возможности
// заменить этот файл сгенерированным через openapi-typescript.

export type BusinessUserRoleName = 'BUSINESS_USER' | 'DEVICE_SERVICER'

export interface BusinessUserRoleTypeDto {
  name: string
  type: BusinessUserRoleName
}

export interface TokenDto {
  role: BusinessUserRoleTypeDto
  accessToken: string
  accessTokenExpiredAt: string
  refreshToken: string
}

// TODO(api): подтвердить точную форму ответа POST /admin/web/auth/login (LoginDto).
// Предполагается, что он содержит как минимум поля TokenDto.
export type LoginDto = TokenDto & {
  businessUser?: {
    id?: string
    login?: string
    name?: string
  }
}

// TODO(api): подтвердить точные поля LoginRequestDto (предполагается login+password).
export interface LoginRequestDto {
  login: string
  password: string
}

export interface PageDto<T> {
  content?: T[]
  items?: T[]
  page?: number
  size?: number
  totalElements?: number
  totalPages?: number
}

export function unwrapPage<T>(page: PageDto<T> | null | undefined): T[] {
  if (!page) return []
  return page.content ?? page.items ?? []
}

// TODO(api): SalePointDto — поля предполагаются по UI админ-панели (Lovable),
// точный контракт не проверен по исходникам DTO-класса.
export interface SalePointDto {
  id: string
  name?: string
  address?: string
  type?: string
  status?: string
  deviceId?: string
}

export interface ProductDto {
  id: string
  name?: string
}

export interface EnumTypeDto<T extends string = string> {
  name?: string
  type: T
}

export type ProductBalanceTypeName =
  | 'WAREHOUSE'
  | 'SALE_POINT'
  | 'EXPIRED'
  | 'STOLEN'
  | 'DAMAGED_PACKAGE'
  | string

export type StorageTypeName = 'WAREHOUSE' | 'MINI_WAREHOUSE' | 'SALE_POINT' | string

// TODO(api): точная форма ProductStorageAmountDto не проверена — предполагается
// поле с количеством товара (amount либо quantity).
export interface ProductStorageAmountDto {
  amount?: number
  quantity?: number
}

export function getStorageAmount(amount: ProductStorageAmountDto | null | undefined): number {
  return amount?.amount ?? amount?.quantity ?? 0
}

export interface ProductBalanceDto {
  id: string
  type: EnumTypeDto<ProductBalanceTypeName>
  product: ProductDto
  salePoint?: SalePointDto | null
  storageAmount: ProductStorageAmountDto
  uploadedToSalePoint?: boolean
}

// TODO(api): точная форма запроса на перемещение (moveToStorage) не проверена —
// предполагается количество + идентификатор целевого хранилища/точки.
export interface ProductBalanceMovementRequestDto {
  quantity: number
  targetSalePointId?: string
  targetStorageId?: string
}

// TODO(api): матрица планограммы — используется только если бэкенд отдаёт
// максимум по товару для точки; если эндпоинт недоступен/не подтверждён,
// UI работает без колонки "Макс" (см. PointDetailPage).
export interface DeviceProductMatrixCellDto {
  productId: string
  maxAmount: number
}
