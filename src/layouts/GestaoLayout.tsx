import { useEffect, useState } from 'react'
import { LogOut } from 'lucide-react'
import { Navigate, Outlet } from 'react-router-dom'
import { AppLogo } from '@/components/ui/AppLogo'
import { Button } from '@/components/ui/Button'
import { gestaoService, setSessaoExpiradaHandler } from '@/services/gestao/gestaoService'

export function GestaoLayout() {
  const [sessao, setSessao] = useState(gestaoService.getSessao)

  useEffect(() => {
    setSessaoExpiradaHandler(() => setSessao(null))
    return () => setSessaoExpiradaHandler(null)
  }, [])

  function handleSair() {
    gestaoService.clearSessao()
    setSessao(null)
  }

  if (!sessao) return <Navigate to="/gestao/login" replace />

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <AppLogo size={36} />
            <h1 className="truncate text-base font-semibold text-neutral-900 sm:text-lg">
              Gestão de assinaturas
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-sm text-neutral-500 sm:inline">{sessao.admin.nome}</span>
            <Button variant="ghost" onClick={handleSair} className="px-3">
              <LogOut className="h-4 w-4" aria-hidden />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  )
}
