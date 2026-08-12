import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ApiError } from '@/api/http'
import { IS_MOCK_MODE } from '@/api/endpoints'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loginValue, setLoginValue] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await login({ login: loginValue, password })
      navigate('/points', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.status === 401 || err.status === 403 ? 'Неверный логин или пароль' : err.message)
      } else {
        setError('Не удалось выполнить вход. Проверьте соединение.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex h-full items-center justify-center bg-navy-900 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <p className="text-xs font-medium uppercase tracking-wide text-brand-600">KAS-PAY</p>
          <h1 className="text-xl font-semibold text-navy-900">Вход сервисмена</h1>
        </CardHeader>
        <CardContent>
          {IS_MOCK_MODE && (
            <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
              Демо-режим: моковые данные, бэкенд не подключён. Логин/пароль — любые (например «test» / «test»).
              Логин «admin» покажет экран «Нет доступа».
            </p>
          )}
          <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
            <Input
              type="text"
              placeholder="Логин"
              autoComplete="username"
              value={loginValue}
              onChange={(e) => setLoginValue(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Пароль"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" variant="brand" size="lg" disabled={isSubmitting}>
              {isSubmitting ? 'Входим…' : 'Войти'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
