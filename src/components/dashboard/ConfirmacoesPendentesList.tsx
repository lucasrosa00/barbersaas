import { MessageCircle } from 'lucide-react'
import { DashboardCollapsible } from '@/components/dashboard/DashboardCollapsible'
import type { ConfirmacaoPendenteItem } from '@/hooks/useConfirmacoesPendentes'
import { formatHorarioIntervalo } from '@/utils/agenda'
import { toLocalISODate } from '@/utils/confirmacoesPendentes'
import { formatDateBR } from '@/utils/timeSlots'

interface ConfirmacoesPendentesListProps {
  items: ConfirmacaoPendenteItem[]
  isLoading?: boolean
}

export function ConfirmacoesPendentesList({
  items,
  isLoading = false,
}: ConfirmacoesPendentesListProps) {
  const hoje = toLocalISODate(new Date())

  const title = isLoading
    ? 'Aguardando confirmação'
    : `Aguardando confirmação (${items.length})`

  return (
    <DashboardCollapsible
      title={title}
      description="Clientes ainda não confirmados com atendimento nas próximas 24 horas."
    >
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-200 py-10 text-center">
          <p className="text-sm text-neutral-500">
            Nenhum cliente pendente de confirmação nas próximas 24 horas.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(({ agendamento, whatsappUrl }) => (
            <div
              key={agendamento.id}
              className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-medium text-neutral-900">{agendamento.clienteNome}</p>
                <p className="text-sm text-neutral-500">
                  {agendamento.data !== hoje ? `${formatDateBR(agendamento.data)} · ` : ''}
                  {formatHorarioIntervalo(agendamento.horario, agendamento.duracaoMinutos)}
                  {' · '}
                  {agendamento.servicoNome} · {agendamento.barbeiroNome}
                </p>
              </div>

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#20bd5a]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Enviar confirmação
                </a>
              ) : (
                <span className="text-xs text-neutral-400">Sem telefone para WhatsApp</span>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardCollapsible>
  )
}
