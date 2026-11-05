import type { AgendamentoStatus } from '@/types/agendamento'

export const AGENDAMENTO_STATUS = [
  { value: 'agendado', label: 'Agendado' },
  { value: 'reservado', label: 'Reservado' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'em_atendimento', label: 'Em atendimento' },
  { value: 'aguardando_pagamento', label: 'Aguardando pagamento' },
  { value: 'finalizado', label: 'Finalizado' },
  { value: 'cancelado', label: 'Cancelado' },
] as const satisfies { value: AgendamentoStatus; label: string }[]

export function getStatusLabel(status: AgendamentoStatus): string {
  return AGENDAMENTO_STATUS.find((s) => s.value === status)?.label ?? status
}

export function getStatusStyles(status: AgendamentoStatus): string {
  const styles: Record<AgendamentoStatus, string> = {
    agendado: 'bg-neutral-100 text-neutral-600 border-neutral-300',
    reservado: 'bg-violet-100 text-violet-800 border-violet-300',
    confirmado: 'bg-neutral-900 text-white border-neutral-900',
    em_atendimento: 'bg-neutral-200 text-neutral-800 border-neutral-400 border-dashed',
    aguardando_pagamento: 'bg-orange-100 text-orange-800 border-orange-300',
    finalizado: 'bg-neutral-50 text-neutral-500 border-neutral-200',
    cancelado: 'bg-neutral-100 text-neutral-400 border-neutral-200 line-through opacity-60',
  }
  return styles[status]
}

/** Estilos coloridos para blocos na grade da agenda */
export function getAgendaStatusStyles(status: AgendamentoStatus): string {
  const styles: Record<AgendamentoStatus, string> = {
    agendado: 'bg-sky-50 text-sky-950 border-sky-200',
    reservado: 'bg-violet-50 text-violet-950 border-violet-300',
    confirmado: 'bg-emerald-50 text-emerald-950 border-emerald-300',
    em_atendimento: 'bg-amber-50 text-amber-950 border-amber-300 border-dashed',
    aguardando_pagamento: 'bg-orange-50 text-orange-950 border-orange-300',
    finalizado: 'bg-neutral-100 text-neutral-600 border-neutral-300',
    cancelado: 'bg-red-50 text-red-700 border-red-200 line-through opacity-75',
  }
  return styles[status]
}

export function getAgendaStatusLegendColor(status: AgendamentoStatus): string {
  const colors: Record<AgendamentoStatus, string> = {
    agendado: 'border-sky-300 bg-sky-400',
    reservado: 'border-violet-400 bg-violet-400',
    confirmado: 'border-emerald-400 bg-emerald-400',
    em_atendimento: 'border-amber-400 bg-amber-400',
    aguardando_pagamento: 'border-orange-400 bg-orange-400',
    finalizado: 'border-neutral-400 bg-neutral-400',
    cancelado: 'border-red-300 bg-red-300',
  }
  return colors[status]
}
