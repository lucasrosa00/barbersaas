export type IntervaloSlot = 15 | 30 | 60

export type TipoEmpresa = 'odontologia' | 'barbearia' | 'tatuagem' | 'beleza'

export interface EmpresaConfig {
  id: string
  nome: string
  logo: string
  telefone: string
  endereco: string
  horarioAbertura: string
  horarioFechamento: string
  intervaloSlots: IntervaloSlot
  confirmacaoManual: boolean
  enviarLinkConfirmacaoWhatsApp: boolean
  mensagemConfirmacaoWhatsApp?: string | null
  permitirMesmoDia: boolean
  tipoEmpresa?: TipoEmpresa | null
}

export type EmpresaConfigFormData = Omit<EmpresaConfig, 'id'>

export interface PreferenciasAgendamento {
  confirmacaoManual: boolean
  enviarLinkConfirmacaoWhatsApp: boolean
  mensagemConfirmacaoWhatsApp?: string | null
  permitirMesmoDia: boolean
  intervaloSlots: IntervaloSlot
}

export interface HorariosFuncionamento {
  horarioAbertura: string
  horarioFechamento: string
  intervaloSlots: IntervaloSlot
}
