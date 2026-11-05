import { useState } from 'react'
import { DashboardCollapsible } from '@/components/dashboard/DashboardCollapsible'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { AGENDAMENTO_STATUS } from '@/constants/agendamentoStatus'
import { METODOS_PAGAMENTO, type MetodoPagamento } from '@/constants/metodoPagamento'
import type { AgendamentoEnriquecido, AgendamentoStatus } from '@/types/agendamento'
import { formatHorarioIntervalo } from '@/utils/agenda'
import { formatDateBR } from '@/utils/timeSlots'

interface AguardandoPagamentoListProps {
  items: AgendamentoEnriquecido[]
  isLoading?: boolean
  onUpdateStatus: (
    agendamento: AgendamentoEnriquecido,
    status: AgendamentoStatus,
    metodoPagamento?: MetodoPagamento,
  ) => Promise<void>
}

export function AguardandoPagamentoList({
  items,
  isLoading = false,
  onUpdateStatus,
}: AguardandoPagamentoListProps) {
  const [editing, setEditing] = useState<AgendamentoEnriquecido>()
  const [status, setStatus] = useState<AgendamentoStatus>('aguardando_pagamento')
  const [metodoPagamento, setMetodoPagamento] = useState<MetodoPagamento | ''>('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function openEditor(agendamento: AgendamentoEnriquecido) {
    setEditing(agendamento)
    setStatus(agendamento.status)
    setMetodoPagamento(agendamento.metodoPagamento ?? '')
    setError('')
  }

  function closeEditor() {
    if (isSaving) return
    setEditing(undefined)
  }

  async function handleSave() {
    if (!editing) return
    if (status === 'finalizado' && !metodoPagamento) {
      setError('Informe o método de pagamento ao finalizar.')
      return
    }

    setIsSaving(true)
    setError('')
    try {
      await onUpdateStatus(
        editing,
        status,
        status === 'finalizado' ? metodoPagamento || undefined : undefined,
      )
      setEditing(undefined)
    } catch {
      setError('Não foi possível atualizar o status.')
    } finally {
      setIsSaving(false)
    }
  }

  const title = isLoading
    ? 'Aguardando pagamento'
    : `Aguardando pagamento (${items.length})`

  return (
    <>
      <DashboardCollapsible
        title={title}
        description="Atendimentos já realizados que ainda não tiveram o pagamento registrado."
      >
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-200 py-10 text-center">
            <p className="text-sm text-neutral-500">
              Nenhum atendimento aguardando pagamento.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((agendamento) => (
              <button
                key={agendamento.id}
                type="button"
                onClick={() => openEditor(agendamento)}
                className="flex w-full flex-col gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-left transition-colors hover:border-neutral-300 hover:bg-neutral-100"
              >
                <p className="font-medium text-neutral-900">{agendamento.clienteNome}</p>
                <p className="text-sm text-neutral-500">
                  {formatDateBR(agendamento.data)}
                  {' · '}
                  {formatHorarioIntervalo(agendamento.horario, agendamento.duracaoMinutos)}
                  {' · '}
                  {agendamento.servicoNome} · {agendamento.barbeiroNome}
                </p>
              </button>
            ))}
          </div>
        )}
      </DashboardCollapsible>

      <Modal open={!!editing} onClose={closeEditor} title="Editar status">
        {editing && (
          <div className="space-y-4">
            <div>
              <p className="font-medium text-neutral-900">{editing.clienteNome}</p>
              <p className="text-sm text-neutral-500">
                {formatDateBR(editing.data)}
                {' · '}
                {formatHorarioIntervalo(editing.horario, editing.duracaoMinutos)}
                {' · '}
                {editing.servicoNome} · {editing.barbeiroNome}
              </p>
            </div>

            <Select
              label="Status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AgendamentoStatus)
                setError('')
              }}
              options={AGENDAMENTO_STATUS.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
            />

            {status === 'finalizado' && (
              <Select
                label="Método de pagamento"
                placeholder="Selecione o método de pagamento"
                value={metodoPagamento}
                onChange={(event) => {
                  setMetodoPagamento(event.target.value as MetodoPagamento)
                  setError('')
                }}
                options={METODOS_PAGAMENTO.map((item) => ({
                  value: item.value,
                  label: item.label,
                }))}
                error={error && !metodoPagamento ? error : undefined}
              />
            )}

            {error && status !== 'finalizado' && (
              <p className="text-sm text-neutral-700">{error}</p>
            )}
            {error && status === 'finalizado' && metodoPagamento && (
              <p className="text-sm text-neutral-700">{error}</p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" onClick={closeEditor}>
                Cancelar
              </Button>
              <Button type="button" onClick={handleSave} isLoading={isSaving}>
                Salvar status
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
