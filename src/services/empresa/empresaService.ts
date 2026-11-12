import { apiClient } from '@/services/api/client'
import { normalizeMensagemConfirmacaoForSave } from '@/utils/whatsappConfirmacaoTemplate'
import type {
  EmpresaConfig,
  EmpresaConfigFormData,
  IntervaloSlot,
  TipoEmpresa,
} from '@/types/empresaConfig'

interface EmpresaConfigApiDto {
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

function mapConfig(dto: EmpresaConfigApiDto): EmpresaConfig {
  return {
    id: dto.id,
    nome: dto.nome,
    logo: dto.logo,
    telefone: dto.telefone,
    endereco: dto.endereco,
    horarioAbertura: dto.horarioAbertura,
    horarioFechamento: dto.horarioFechamento,
    intervaloSlots: Number(dto.intervaloSlots) as IntervaloSlot,
    confirmacaoManual: dto.confirmacaoManual,
    enviarLinkConfirmacaoWhatsApp: dto.enviarLinkConfirmacaoWhatsApp,
    mensagemConfirmacaoWhatsApp: dto.mensagemConfirmacaoWhatsApp ?? null,
    permitirMesmoDia: dto.permitirMesmoDia,
    tipoEmpresa: dto.tipoEmpresa ?? null,
  }
}

export const empresaService = {
  async get(): Promise<EmpresaConfig> {
    const data = await apiClient<EmpresaConfigApiDto>('/empresa/config')
    return mapConfig(data)
  },

  async updateDados(
    data: Pick<
      EmpresaConfigFormData,
      'nome' | 'logo' | 'telefone' | 'endereco' | 'tipoEmpresa'
    >,
  ) {
    const updated = await apiClient<EmpresaConfigApiDto>('/empresa/config/dados', {
      method: 'PUT',
      body: JSON.stringify({
        ...data,
        tipoEmpresa: data.tipoEmpresa || null,
      }),
    })
    return mapConfig(updated)
  },

  async updateHorarios(
    data: Pick<
      EmpresaConfigFormData,
      'horarioAbertura' | 'horarioFechamento' | 'intervaloSlots'
    >,
  ) {
    const updated = await apiClient<EmpresaConfigApiDto>('/empresa/config/horarios', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return mapConfig(updated)
  },

  async updatePreferencias(
    data: Pick<
      EmpresaConfigFormData,
      | 'confirmacaoManual'
      | 'enviarLinkConfirmacaoWhatsApp'
      | 'mensagemConfirmacaoWhatsApp'
      | 'permitirMesmoDia'
    >,
  ) {
    const payload = {
      ...data,
      mensagemConfirmacaoWhatsApp: normalizeMensagemConfirmacaoForSave(
        data.mensagemConfirmacaoWhatsApp,
      ),
    }
    const updated = await apiClient<EmpresaConfigApiDto>(
      '/empresa/config/preferencias',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
    )
    return mapConfig(updated)
  },
}
