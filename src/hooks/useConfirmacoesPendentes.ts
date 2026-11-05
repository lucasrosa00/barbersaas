import { useCallback, useEffect, useState } from 'react'
import { agendamentoService } from '@/services/agenda/agendamentoService'
import { clienteService } from '@/services/clientes/clienteService'
import { empresaService } from '@/services/empresa/empresaService'
import type { AgendamentoEnriquecido } from '@/types/agendamento'
import type { EmpresaConfig } from '@/types/empresaConfig'
import {
  datasDaJanela24Horas,
  filtrarConfirmacoesPendentes,
} from '@/utils/confirmacoesPendentes'
import { buildAgendamentoConfirmacaoWhatsAppUrl } from '@/utils/whatsapp'

export interface ConfirmacaoPendenteItem {
  agendamento: AgendamentoEnriquecido
  telefone?: string
  whatsappUrl: string | null
}

export function useConfirmacoesPendentes(empresaId: string) {
  const [items, setItems] = useState<ConfirmacaoPendenteItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const load = useCallback(async () => {
    if (!empresaId) return
    setIsLoading(true)
    try {
      const agora = new Date()
      const datas = datasDaJanela24Horas(agora)
      const [agendas, clientes, config] = await Promise.all([
        Promise.all(datas.map((data) => agendamentoService.list(empresaId, data))),
        clienteService.listAll(empresaId),
        empresaService.get(),
      ])

      const telefones = new Map(clientes.map((cliente) => [cliente.id, cliente.telefone]))
      const pendentes = filtrarConfirmacoesPendentes(agendas.flat(), agora)

      setItems(pendentes.map((agendamento) => toItem(agendamento, telefones, config)))
    } finally {
      setIsLoading(false)
    }
  }, [empresaId])

  useEffect(() => {
    load()
  }, [load])

  return { items, isLoading, reload: load }
}

function toItem(
  agendamento: AgendamentoEnriquecido,
  telefones: Map<string, string>,
  config: EmpresaConfig,
): ConfirmacaoPendenteItem {
  const telefone = telefones.get(agendamento.clienteId)
  const whatsappUrl = telefone
    ? buildAgendamentoConfirmacaoWhatsAppUrl(telefone, {
        clienteNome: agendamento.clienteNome,
        data: agendamento.data,
        horario: agendamento.horario,
        duracaoMinutos: agendamento.duracaoMinutos,
        servicoNome: agendamento.servicoNome,
        barbeiroNome: agendamento.barbeiroNome,
        empresaNome: config.nome,
        tokenConfirmacao: agendamento.tokenConfirmacao,
        enviarLinkConfirmacao: config.enviarLinkConfirmacaoWhatsApp,
        mensagemConfirmacaoWhatsApp: config.mensagemConfirmacaoWhatsApp,
      })
    : null

  return { agendamento, telefone, whatsappUrl }
}
