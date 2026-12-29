import { Check } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { AppLogo } from '@/components/ui/AppLogo'
import { labels } from '@/constants/terminology'
import { buildRenovacaoUrl, getWhatsAppRenovacao } from '@/utils/assinatura'

const GUARDADOS = [
  'Seus clientes e todo o histórico de atendimentos',
  'Os agendamentos que já estavam marcados',
  'Serviços, equipe, horários e financeiro',
]

export function AssinaturaBloqueadaPage() {
  const whatsApp = getWhatsAppRenovacao()

  // Sem o bloqueio informado pela API, não há o que mostrar aqui.
  if (whatsApp === null) return <Navigate to="/login" replace />

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-10">
      <main className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <AppLogo size={40} />
          <span className="font-semibold text-neutral-900">{labels.appName}</span>
        </div>

        <h1 className="text-2xl font-bold leading-tight text-neutral-900">
          Sua agenda está pausada, mas nada foi perdido
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">
          Falta só renovar a assinatura para você voltar a organizar seus horários e
          atender com tranquilidade. Está tudo guardado, do jeito que você deixou:
        </p>

        <ul className="mt-5 space-y-3">
          {GUARDADOS.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-neutral-800">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
              {item}
            </li>
          ))}
        </ul>

        {whatsApp && (
          <>
            <a
              href={buildRenovacaoUrl(whatsApp)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 flex w-full items-center justify-center rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Renovar pelo WhatsApp
            </a>
            <p className="mt-3 text-center text-xs text-neutral-500">
              Assim que o pagamento for confirmado, seu acesso é liberado.
            </p>
          </>
        )}

        <Link
          to="/login"
          className="mt-6 block text-center text-sm font-medium text-neutral-900 underline-offset-4 hover:underline"
        >
          Já renovei, quero entrar
        </Link>
      </main>
    </div>
  )
}
