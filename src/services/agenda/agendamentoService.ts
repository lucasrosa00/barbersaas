import { apiClient } from '@/services/api/client'
import type {
  AgendamentoEnriquecido,
  AgendamentoFormData,
  AgendamentoStatus,
  MetodoPagamento,
} from '@/types/agendamento'

interface AgendamentoApiDto {
  id: string
  clienteId: string
  clienteNome: string
  barbeiroId: string
  barbeiroNome: string
  servicoIds: string[]
  servicoNome: string
  data: string
  horario: string
  status: AgendamentoStatus
  duracaoMinutos: number
  valorComDesconto?: number | null
  metodoPagamento?: MetodoPagamento | null
  tokenConfirmacao?: string | null
  percentualRepasse?: number | null
  percentualDestinatarioId?: string | null
}

function mapAgendamento(dto: AgendamentoApiDto, empresaId: string): AgendamentoEnriquecido {
  return {
    id: dto.id,
    empresaId,
    clienteId: dto.clienteId,
    barbeiroId: dto.barbeiroId,
    servicoIds: dto.servicoIds,
    data: dto.data,
    horario: dto.horario,
    status: dto.status,
    clienteNome: dto.clienteNome,
    barbeiroNome: dto.barbeiroNome,
    servicoNome: dto.servicoNome,
    duracaoMinutos: dto.duracaoMinutos,
    valorComDesconto: dto.valorComDesconto ?? undefined,
    metodoPagamento: dto.metodoPagamento ?? undefined,
    tokenConfirmacao: dto.tokenConfirmacao ?? undefined,
    percentualRepasse: dto.percentualRepasse ?? null,
    percentualDestinatarioId: dto.percentualDestinatarioId ?? null,
  }
}

function toRequestBody(data: AgendamentoFormData) {
  return {
    clienteId: data.clienteId,
    barbeiroId: data.barbeiroId,
    servicoIds: data.servicoIds,
    data: data.data,
    horario: data.horario,
    status: data.status,
    duracaoMinutos: data.duracaoMinutos,
    valorComDesconto: data.valorComDesconto ?? null,
    metodoPagamento: data.status === 'finalizado' ? (data.metodoPagamento ?? null) : null,
    percentualRepasse:
      data.percentualRepasse === undefined || data.percentualRepasse === null
        ? null
        : Number(data.percentualRepasse),
  }
}

export const agendamentoService = {
  async list(
    empresaId: string,
    data?: string,
    status?: AgendamentoStatus,
  ): Promise<AgendamentoEnriquecido[]> {
    const params = new URLSearchParams()
    if (data) params.set('data', data)
    if (status) params.set('status', status)
    const query = params.size > 0 ? `?${params.toString()}` : ''
    const items = await apiClient<AgendamentoApiDto[]>(`/agendamentos${query}`)
    return items.map((item) => mapAgendamento(item, empresaId))
  },

  async create(
    empresaId: string,
    data: AgendamentoFormData,
  ): Promise<AgendamentoEnriquecido> {
    const created = await apiClient<AgendamentoApiDto>('/agendamentos', {
      method: 'POST',
      body: JSON.stringify(toRequestBody(data)),
    })
    return mapAgendamento(created, empresaId)
  },

  async update(
    empresaId: string,
    id: string,
    data: AgendamentoFormData,
  ): Promise<AgendamentoEnriquecido> {
    const updated = await apiClient<AgendamentoApiDto>(`/agendamentos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(toRequestBody(data)),
    })
    return mapAgendamento(updated, empresaId)
  },

  async cancel(empresaId: string, id: string): Promise<AgendamentoEnriquecido> {
    const canceled = await apiClient<AgendamentoApiDto>(
      `/agendamentos/${id}/cancelar`,
      { method: 'PATCH' },
    )
    return mapAgendamento(canceled, empresaId)
  },

  async delete(_empresaId: string, id: string): Promise<void> {
    await apiClient<void>(`/agendamentos/${id}`, { method: 'DELETE' })
  },
}
