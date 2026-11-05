import { useDashboard } from '@/hooks/useDashboard'
import { useConfirmacoesPendentes } from '@/hooks/useConfirmacoesPendentes'
import { useAuth } from '@/hooks/useAuth'
import { DashboardKpiCards } from '@/components/dashboard/DashboardKpiCards'
import { AgendamentosHojeList } from '@/components/dashboard/AgendamentosHojeList'
import { ConfirmacoesPendentesList } from '@/components/dashboard/ConfirmacoesPendentesList'
import {
  DashboardQuickActions,
} from '@/components/dashboard/DashboardQuickActions'
import { FaturamentoChart } from '@/components/financeiro/FaturamentoChart'
import { formatDateBR, toISODate } from '@/utils/timeSlots'

export function DashboardPage() {
  const { user } = useAuth()
  const empresaId = user?.empresaId ?? ''
  const { data, isLoading } = useDashboard(empresaId)
  const confirmacoes = useConfirmacoesPendentes(empresaId)

  if (!user) return null

  if (isLoading || !data) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
      </div>
    )
  }

  const hoje = formatDateBR(toISODate(new Date()))

  return (
    <div className="flex flex-col gap-6">
      <div className="order-1 lg:order-none">
        <p className="text-sm text-neutral-500">
          Olá, {user.nome.split(' ')[0]} · {hoje}
        </p>
        <p className="text-lg font-semibold text-neutral-900">{user.empresa.nome}</p>
      </div>

      <div className="order-3 lg:order-none">
        <DashboardKpiCards
          agendamentosHoje={data.agendamentosHoje.length}
          agendamentosPendentes={data.agendamentosPendentes}
          faturamentoDia={data.faturamentoDia}
          listaEspera={data.listaEspera}
          totalClientes={data.totalClientes}
        />
      </div>

      <div className="order-2 grid gap-4 lg:order-none lg:grid-cols-2">
        <AgendamentosHojeList agendamentos={data.agendamentosHoje} />
        <ConfirmacoesPendentesList
          items={confirmacoes.items}
          isLoading={confirmacoes.isLoading}
        />
      </div>

      <div className="order-4 lg:order-none">
        <FaturamentoChart
          title="Faturamento — últimos 7 dias"
          data={data.faturamentoDiario}
        />
      </div>

      <div className="order-5 lg:order-none">
        <DashboardQuickActions />
      </div>
    </div>
  )
}
