export type TipoNotificacao = 'confirmacao_presenca' | 'vencimento_assinatura'

export interface Notificacao {
  id: string
  tipo: TipoNotificacao
  agendamentoId?: string | null
  titulo: string
  mensagem: string
  lida: boolean
  createdAt: string
  agendamentoData?: string | null
  agendamentoHorario?: string | null
}
