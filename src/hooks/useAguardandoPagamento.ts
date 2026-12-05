import { useCallback, useEffect, useState } from 'react'
import { agendamentoService } from '@/services/agenda/agendamentoService'
import type { AgendamentoEnriquecido, AgendamentoStatus } from '@/types/agendamento'
import type { MetodoPagamento } from '@/constants/metodoPagamento'

export function useAguardandoPagamento(empresaId: string) {
  const [items, setItems] = useState<AgendamentoEnriquecido[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const load = useCallback(async () => {
    if (!empresaId) return
    setIsLoading(true)
    try {
      const data = await agendamentoService.list(
        empresaId,
        undefined,
        'aguardando_pagamento',
      )
      setItems(data.filter((item) => item.status === 'aguardando_pagamento'))
    } finally {
      setIsLoading(false)
    }
  }, [empresaId])

  useEffect(() => {
    load()
  }, [load])

  const updateStatus = useCallback(
    async (
      agendamento: AgendamentoEnriquecido,
      status: AgendamentoStatus,
      metodoPagamento?: MetodoPagamento,
    ) => {
      await agendamentoService.update(empresaId, agendamento.id, {
        clienteId: agendamento.clienteId,
        barbeiroId: agendamento.barbeiroId,
        servicoIds: agendamento.servicoIds,
        data: agendamento.data,
        horario: agendamento.horario,
        duracaoMinutos: agendamento.duracaoMinutos,
        valorComDesconto: agendamento.valorComDesconto,
        status,
        metodoPagamento,
        percentualRepasse: agendamento.percentualRepasse,
      })
      await load()
    },
    [empresaId, load],
  )

  return { items, isLoading, reload: load, updateStatus }
}
