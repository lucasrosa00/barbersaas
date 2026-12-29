import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { apiClient } from '@/services/api/client'
import type { AssinaturaStatus } from '@/types/assinatura'
import { buildRenovacaoUrl } from '@/utils/assinatura'
import { formatDateBR } from '@/utils/formatDate'
import { isProfissional } from '@/utils/profissional'

const INTERVALO_MS = 5 * 60_000

export function AvisoAssinatura() {
  const { user } = useAuth()
  const habilitado = !!user && !isProfissional(user)
  const [status, setStatus] = useState<AssinaturaStatus | null>(null)

  useEffect(() => {
    if (!habilitado) return

    let ativo = true

    async function carregar() {
      try {
        const data = await apiClient<AssinaturaStatus>('/assinatura')
        if (ativo) setStatus(data)
      } catch {
        // O aviso é complementar: uma falha aqui não pode atrapalhar o uso da agenda.
      }
    }

    carregar()
    const intervalo = window.setInterval(carregar, INTERVALO_MS)
    return () => {
      ativo = false
      window.clearInterval(intervalo)
    }
  }, [habilitado])

  if (!habilitado || !status?.exibirAviso || !status.dataVencimento) return null

  const vencimento = formatDateBR(status.dataVencimento)
  const vencida = status.situacao === 'em_tolerancia'

  return (
    <div
      role="status"
      className={`flex flex-col gap-3 border-b px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 ${
        vencida
          ? 'border-red-200 bg-red-50 text-red-900'
          : 'border-amber-200 bg-amber-50 text-amber-900'
      }`}
    >
      <p className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>
          {vencida
            ? `Sua assinatura venceu em ${vencimento}. Sua agenda continua funcionando até ${formatDateBR(status.ultimoDiaDeAcesso ?? '')}. Renove para não ficar sem acesso.`
            : `Sua assinatura vence em ${vencimento}. Renove com antecedência: os dias que faltam continuam valendo.`}
        </span>
      </p>

      {status.whatsApp && (
        <a
          href={buildRenovacaoUrl(status.whatsApp, user.empresa.nome)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Renovar pelo WhatsApp
        </a>
      )}
    </div>
  )
}
