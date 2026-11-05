import type { AgendamentoEnriquecido, AgendamentoStatus } from '@/types/agendamento'

const STATUS_NAO_CONFIRMADO = new Set<AgendamentoStatus>(['agendado', 'reservado'])
const JANELA_MS = 24 * 60 * 60 * 1000

export function toLocalISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseAgendamentoDateTime(data: string, horario: string): Date | null {
  const [year, month, day] = data.split('-').map(Number)
  const [hour, minute] = horario.split(':').map(Number)
  if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) return null
  return new Date(year, month - 1, day, hour, minute, 0, 0)
}

export function isAgendamentoNaoConfirmado(status: AgendamentoStatus): boolean {
  return STATUS_NAO_CONFIRMADO.has(status)
}

/** Atendimento ainda não começou e começa em até 24 horas. */
export function isDentroDasProximas24Horas(
  data: string,
  horario: string,
  agora = new Date(),
): boolean {
  const inicio = parseAgendamentoDateTime(data, horario)
  if (!inicio) return false
  const diff = inicio.getTime() - agora.getTime()
  return diff >= 0 && diff <= JANELA_MS
}

export function datasDaJanela24Horas(agora = new Date()): string[] {
  const fim = new Date(agora.getTime() + JANELA_MS)
  const hoje = toLocalISODate(agora)
  const ate = toLocalISODate(fim)
  return hoje === ate ? [hoje] : [hoje, ate]
}

export function filtrarConfirmacoesPendentes(
  agendamentos: AgendamentoEnriquecido[],
  agora = new Date(),
): AgendamentoEnriquecido[] {
  return agendamentos
    .filter(
      (agendamento) =>
        isAgendamentoNaoConfirmado(agendamento.status) &&
        isDentroDasProximas24Horas(agendamento.data, agendamento.horario, agora),
    )
    .sort((a, b) => {
      const inicioA = parseAgendamentoDateTime(a.data, a.horario)?.getTime() ?? 0
      const inicioB = parseAgendamentoDateTime(b.data, b.horario)?.getTime() ?? 0
      return inicioA - inicioB
    })
}
