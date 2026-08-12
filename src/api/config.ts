export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? ''

if (!API_BASE_URL && import.meta.env.DEV) {
  // eslint-disable-next-line no-console
  console.warn(
    '[api] VITE_API_BASE_URL не задан — задайте его в .env.local, иначе запросы к kaspay API не пройдут.',
  )
}

export const ADMIN_WEB_PREFIX = '/admin/web'
export const X_BID_TOKEN_HEADER = 'X-Bid-Token'
export const TOKEN_STORAGE_KEY = 'servisman.token'
