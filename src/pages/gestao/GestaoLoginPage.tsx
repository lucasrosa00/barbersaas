import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { AppLogo } from '@/components/ui/AppLogo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { gestaoService } from '@/services/gestao/gestaoService'
import type { LoginCredentials } from '@/types/auth'

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
})

export function GestaoLoginPage() {
  const navigate = useNavigate()
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  if (gestaoService.getSessao()) return <Navigate to="/gestao" replace />

  async function onSubmit(data: LoginCredentials) {
    setErro(null)
    try {
      await gestaoService.login(data)
      navigate('/gestao', { replace: true })
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível entrar')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-10">
      <main className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <AppLogo size={40} />
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">Gestão de assinaturas</h1>
            <p className="text-sm text-neutral-500">Acesso do administrador</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {erro && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {erro}
            </p>
          )}
          <Input
            label="E-mail"
            type="email"
            autoComplete="username"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Senha"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Entrar
          </Button>
        </form>
      </main>
    </div>
  )
}
