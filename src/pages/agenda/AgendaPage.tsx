import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, RefreshCw } from 'lucide-react'
import { AgendaGrid } from '@/components/agenda/AgendaGrid'
import { AgendamentoFormModal } from '@/components/agenda/AgendamentoFormModal'
import { AgendamentoMoveModal } from '@/components/agenda/AgendamentoMoveModal'
import { NovoItemAgendaDialog } from '@/components/agenda/NovoItemAgendaDialog'
import { BloqueioHorarioFormModal } from '@/components/bloqueios/BloqueioHorarioFormModal'
import { BloqueioDetalheModal } from '@/components/agenda/BloqueioDetalheModal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { DatePickerField } from '@/components/ui/DatePickerField'
import { Select } from '@/components/ui/Select'
import { useAuth } from '@/hooks/useAuth'
import { useAgendamentos } from '@/hooks/useAgendamentos'
import { useBloqueiosPorData } from '@/hooks/useBloqueiosHorario'
import { useBarbeiros } from '@/hooks/useBarbeiros'
import { useClientes } from '@/hooks/useClientes'
import { useEmpresaConfig } from '@/hooks/useEmpresaConfig'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useServicos } from '@/hooks/useServicos'
import type {
  AgendamentoEnriquecido,
  AgendamentoFormData,
} from '@/types/agendamento'
import type { BloqueioHorario, BloqueioHorarioFormData } from '@/types/bloqueioHorario'
import { labels } from '@/constants/terminology'
import { formatDateBR, formatWeekdayLong, isToday } from '@/utils/formatDate'
import { addDays, minutesToTime, timeToMinutes } from '@/utils/timeSlots'
import {
  AGENDAMENTO_STATUS,
  getAgendaStatusLegendColor,
} from '@/constants/agendamentoStatus'
import { bloqueioHorarioService } from '@/services/bloqueios/bloqueioHorarioService'
import { useHeaderActionsDispatch } from '@/contexts/HeaderActionsContext'
import { formatClienteNome } from '@/utils/formatClienteNome'
import { getLinkedBarbeiroId } from '@/utils/profissional'

export function AgendaPage() {
  const { user } = useAuth()
  const location = useLocation()
  const empresaId = user?.empresaId ?? ''
  const linkedBarbeiroId = getLinkedBarbeiroId(user)

  const {
    agendamentos,
    todosAgendamentos,
    selectedDate,
    setSelectedDate,
    isLoading,
    isReloading,
    createAgendamento,
    updateAgendamento,
    cancelAgendamento,
    deleteAgendamento,
    reload: reloadAgendamentos,
  } = useAgendamentos(empresaId)

  const { barbeiros: allBarbeiros } = useBarbeiros(empresaId)
  const barbeiros = useMemo(
    () =>
      linkedBarbeiroId
        ? allBarbeiros.filter((b) => b.id === linkedBarbeiroId)
        : allBarbeiros,
    [allBarbeiros, linkedBarbeiroId],
  )
  const { bloqueios, reload: reloadBloqueios } = useBloqueiosPorData(empresaId, selectedDate)
  const { clientes, createCliente } = useClientes(empresaId, { all: true })
  const { servicos } = useServicos(empresaId, { all: true })
  const { config: empresaConfig } = useEmpresaConfig()

  const intervaloSlots = empresaConfig?.intervaloSlots ?? 15
  const agendaInicio = empresaConfig?.horarioAbertura
  const agendaFim = empresaConfig?.horarioFechamento

  const [formOpen, setFormOpen] = useState(false)
  const [editingAgendamento, setEditingAgendamento] = useState<
    AgendamentoEnriquecido | undefined
  >()
  const [prefilled, setPrefilled] = useState<Partial<AgendamentoFormData>>()
  const [bloqueioFormOpen, setBloqueioFormOpen] = useState(false)
  const [bloqueioPrefilled, setBloqueioPrefilled] = useState<
    Partial<BloqueioHorarioFormData> | undefined
  >()
  const [novoItemPrompt, setNovoItemPrompt] = useState<{
    barbeiroId?: string
    horario?: string
  } | null>(null)
  const [selectedBarbeiroId, setSelectedBarbeiroId] = useState('')
  const [pendingMove, setPendingMove] = useState<{
    agendamento: AgendamentoEnriquecido
    barbeiroId: string
    horario: string
  } | null>(null)
  const [isMoving, setIsMoving] = useState(false)
  const [formKey, setFormKey] = useState('initial')
  const [remarcarPrompt, setRemarcarPrompt] = useState<{
    clienteId: string
    barbeiroId: string
    servicoIds: string[]
    clienteNome: string
  } | null>(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedBloqueio, setSelectedBloqueio] = useState<BloqueioHorario | null>(
    null,
  )
  const [cancelBloqueioConfirmOpen, setCancelBloqueioConfirmOpen] = useState(false)
  const [isCancelingBloqueio, setIsCancelingBloqueio] = useState(false)

  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const { setActions, clearActions } = useHeaderActionsDispatch()

  function addMinutes(horario: string, minutes: number): string {
    return minutesToTime(timeToMinutes(horario) + minutes)
  }

  const handleReloadAgendamentos = useCallback(async () => {
    await Promise.all([reloadAgendamentos(), reloadBloqueios()])
  }, [reloadAgendamentos, reloadBloqueios])

  useLayoutEffect(() => {
    setActions(
      <button
        type="button"
        onClick={handleReloadAgendamentos}
        disabled={isReloading}
        className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Recarregar agendamentos"
        title="Recarregar agendamentos"
      >
        <RefreshCw className={`h-5 w-5 ${isReloading ? 'animate-spin' : ''}`} />
      </button>,
    )

    return () => clearActions()
  }, [handleReloadAgendamentos, isReloading, setActions, clearActions])

  function openAgendamentoFromPrompt() {
    const prompt = novoItemPrompt
    setNovoItemPrompt(null)

    if (prompt?.barbeiroId && prompt?.horario) {
      handleSlotCreateAgendamento(prompt.barbeiroId, prompt.horario)
      return
    }

    handleOpenCreateAgendamento()
  }

  function openBloqueioFromPrompt() {
    const prompt = novoItemPrompt
    setNovoItemPrompt(null)

    const horarioInicio = prompt?.horario ?? '09:00'
    const horarioFim = addMinutes(horarioInicio, 60)

    const bloqueioBarbeiroId = resolveBarbeiroId(prompt?.barbeiroId)
    setBloqueioPrefilled({
      tipo: 'pontual',
      data: selectedDate,
      horarioInicio,
      horarioFim,
      ...(bloqueioBarbeiroId ? { barbeiroId: bloqueioBarbeiroId } : {}),
    })
    setBloqueioFormOpen(true)
  }

  useEffect(() => {
    const state = location.state as { selectedDate?: string } | null
    if (state?.selectedDate) {
      setSelectedDate(state.selectedDate)
    }
  }, [location.state, setSelectedDate])

  useEffect(() => {
    if (linkedBarbeiroId) {
      setSelectedBarbeiroId(linkedBarbeiroId)
      return
    }

    if (barbeiros.length === 0) {
      setSelectedBarbeiroId('')
      return
    }

    const barbeiroValido = barbeiros.some((b) => b.id === selectedBarbeiroId)
    if (!barbeiroValido) {
      setSelectedBarbeiroId(barbeiros[0].id)
    }
  }, [barbeiros, selectedBarbeiroId, linkedBarbeiroId])

  const barbeirosVisiveis = useMemo(() => {
    if (linkedBarbeiroId || isDesktop) return barbeiros
    if (!selectedBarbeiroId) return []
    return barbeiros.filter((b) => b.id === selectedBarbeiroId)
  }, [barbeiros, isDesktop, selectedBarbeiroId, linkedBarbeiroId])

  const barbeiroSelecionado = barbeiros.find((b) => b.id === selectedBarbeiroId)

  const agendamentosAtivos = useMemo(
    () => agendamentos.filter((a) => a.status !== 'cancelado'),
    [agendamentos],
  )

  const datasComAgendamento = useMemo(
    () => [...new Set(todosAgendamentos.map((a) => a.data))],
    [todosAgendamentos],
  )

  function resolveBarbeiroId(preferred?: string) {
    return linkedBarbeiroId ?? preferred ?? ''
  }

  function handleOpenCreateAgendamento() {
    setEditingAgendamento(undefined)
    setFormKey(`create-${Date.now()}`)
    const preferredBarbeiroId =
      linkedBarbeiroId ||
      (!isDesktop && selectedBarbeiroId ? selectedBarbeiroId : undefined)
    setPrefilled({
      data: selectedDate,
      horario: '09:00',
      status: 'agendado',
      ...(preferredBarbeiroId ? { barbeiroId: preferredBarbeiroId } : {}),
    })
    setFormOpen(true)
  }

  function handleSlotCreateAgendamento(barbeiroId: string, horario: string) {
    setEditingAgendamento(undefined)
    const lockedBarbeiroId = resolveBarbeiroId(barbeiroId)
    setFormKey(`slot-${lockedBarbeiroId}-${horario}`)
    setPrefilled({
      barbeiroId: lockedBarbeiroId,
      horario,
      data: selectedDate,
      status: 'agendado',
    })
    setFormOpen(true)
  }

  function handleOpenCreate() {
    setNovoItemPrompt(
      linkedBarbeiroId ? { barbeiroId: linkedBarbeiroId } : {},
    )
  }

  function handleSlotClick(barbeiroId: string, horario: string) {
    setNovoItemPrompt({
      barbeiroId: resolveBarbeiroId(barbeiroId),
      horario,
    })
  }

  function handleAgendamentoClick(agendamento: AgendamentoEnriquecido) {
    setEditingAgendamento(agendamento)
    setFormKey(agendamento.id)
    setPrefilled(undefined)
    setFormOpen(true)
  }

  function handleCloseForm() {
    setFormOpen(false)
    setEditingAgendamento(undefined)
    setPrefilled(undefined)
  }

  function handleCloseBloqueioForm() {
    setBloqueioFormOpen(false)
    setBloqueioPrefilled(undefined)
  }

  async function handleSubmit(data: AgendamentoFormData) {
    const editing = editingAgendamento
    const justFinalized =
      !!editing &&
      data.status === 'finalizado' &&
      editing.status !== 'finalizado'

    if (editing) {
      await updateAgendamento(editing.id, data)
    } else {
      await createAgendamento(data)
    }

    handleCloseForm()

    if (justFinalized) {
      const cliente = clientes.find((c) => c.id === data.clienteId)
      const clienteNome = cliente
        ? formatClienteNome(cliente.nome, cliente.tipoCliente)
        : 'este cliente'
      setRemarcarPrompt({
        clienteId: data.clienteId,
        barbeiroId: data.barbeiroId,
        servicoIds: data.servicoIds,
        clienteNome,
      })
    }
  }

  async function handleSubmitBloqueio(data: BloqueioHorarioFormData) {
    await bloqueioHorarioService.create(data)
    await reloadBloqueios()
  }

  function handleBloqueioClick(bloqueio: BloqueioHorario) {
    setSelectedBloqueio(bloqueio)
  }

  function handleCloseBloqueioDetalhe() {
    if (isCancelingBloqueio) return
    setSelectedBloqueio(null)
    setCancelBloqueioConfirmOpen(false)
  }

  function handleRequestCancelBloqueio() {
    setCancelBloqueioConfirmOpen(true)
  }

  async function handleConfirmCancelBloqueio() {
    if (!selectedBloqueio) return

    setIsCancelingBloqueio(true)
    try {
      await bloqueioHorarioService.delete(selectedBloqueio.id)
      await reloadBloqueios()
      setCancelBloqueioConfirmOpen(false)
      setSelectedBloqueio(null)
    } finally {
      setIsCancelingBloqueio(false)
    }
  }

  function handleConfirmRemarcar() {
    if (!remarcarPrompt) return

    setEditingAgendamento(undefined)
    setPrefilled({
      clienteId: remarcarPrompt.clienteId,
      barbeiroId: remarcarPrompt.barbeiroId,
      servicoIds: remarcarPrompt.servicoIds,
      status: 'agendado',
      data: '',
      horario: '',
    })
    setFormKey(`remarcar-${Date.now()}`)
    setRemarcarPrompt(null)
    setFormOpen(true)
  }

  async function handleCancelAgendamento() {
    if (editingAgendamento) {
      await cancelAgendamento(editingAgendamento.id)
      handleCloseForm()
    }
  }

  function handleRequestDeleteAgendamento() {
    setDeleteConfirmOpen(true)
  }

  async function handleConfirmDeleteAgendamento() {
    if (!editingAgendamento) return

    setIsDeleting(true)
    try {
      await deleteAgendamento(editingAgendamento.id)
      setDeleteConfirmOpen(false)
      handleCloseForm()
    } finally {
      setIsDeleting(false)
    }
  }

  function handleAgendamentoMove(
    agendamento: AgendamentoEnriquecido,
    barbeiroId: string,
    horario: string,
  ) {
    const targetBarbeiroId = resolveBarbeiroId(barbeiroId)
    if (linkedBarbeiroId && targetBarbeiroId !== linkedBarbeiroId) return
    setPendingMove({ agendamento, barbeiroId: targetBarbeiroId, horario })
  }

  async function handleConfirmMove() {
    if (!pendingMove) return

    setIsMoving(true)
    try {
      await updateAgendamento(pendingMove.agendamento.id, {
        clienteId: pendingMove.agendamento.clienteId,
        barbeiroId: pendingMove.barbeiroId,
        servicoIds: pendingMove.agendamento.servicoIds,
        data: pendingMove.agendamento.data,
        horario: pendingMove.horario,
        duracaoMinutos: pendingMove.agendamento.duracaoMinutos,
        valorComDesconto: pendingMove.agendamento.valorComDesconto,
        status: pendingMove.agendamento.status,
        metodoPagamento: pendingMove.agendamento.metodoPagamento,
        percentualRepasse: pendingMove.agendamento.percentualRepasse,
      })
      setPendingMove(null)
    } finally {
      setIsMoving(false)
    }
  }

  const pendingMoveBarbeiro = pendingMove
    ? barbeiros.find((b) => b.id === pendingMove.barbeiroId)
    : undefined

  if (!user) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white p-3 sm:w-auto sm:min-w-[16rem] sm:justify-start sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
          <Button
            variant="ghost"
            className="shrink-0 px-2"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            aria-label="Dia anterior"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>

          <div className="min-w-0 flex-1 text-center sm:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <p className="text-lg font-bold leading-tight text-neutral-900 sm:text-xl">
                  {formatWeekdayLong(selectedDate)}
                </p>
                {isToday(selectedDate) && (
                  <span className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    Hoje
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-neutral-600">
                {formatDateBR(selectedDate)}
              </p>
              <p className="text-xs text-neutral-500">
                {agendamentosAtivos.length}{' '}
                {agendamentosAtivos.length === 1 ? 'agendamento' : 'agendamentos'}
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            className="shrink-0 px-2"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            aria-label="Próximo dia"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="min-w-0 w-full sm:w-auto">
          <DatePickerField
            label="Data"
            hideLabel
            value={selectedDate}
            onChange={setSelectedDate}
            autoWidthDesktop
            markedDates={datasComAgendamento}
          />
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button onClick={handleOpenCreate} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Novo Agendamento
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const bloqueioBarbeiroId = resolveBarbeiroId(
                !isDesktop && selectedBarbeiroId
                  ? selectedBarbeiroId
                  : undefined,
              )
              setBloqueioPrefilled({
                tipo: 'pontual',
                data: selectedDate,
                horarioInicio: '09:00',
                horarioFim: '10:00',
                ...(bloqueioBarbeiroId
                  ? { barbeiroId: bloqueioBarbeiroId }
                  : {}),
              })
              setBloqueioFormOpen(true)
            }}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Novo Bloqueio
          </Button>
        </div>
      </div>

      {!isDesktop && !linkedBarbeiroId && barbeiros.length > 0 && (
        <div className="rounded-xl border border-neutral-200 bg-white p-4 lg:hidden">
          <Select
            label={labels.professional.one}
            value={selectedBarbeiroId}
            onChange={(e) => setSelectedBarbeiroId(e.target.value)}
            options={barbeiros.map((b) => ({
              value: b.id,
              label: `${b.nome} (${b.horarioInicio} — ${b.horarioFim})`,
            }))}
          />
          {barbeiroSelecionado && (
            <p className="mt-2 text-xs text-neutral-500">
              {labels.professional.showingAgenda(barbeiroSelecionado.nome)}
            </p>
          )}
        </div>
      )}

      {/* Legenda de status */}
      <div className="flex flex-wrap gap-3 text-xs">
        {AGENDAMENTO_STATUS.map(({ value: status, label }) => (
          <div key={status} className="flex items-center gap-1.5">
            <span
              className={`h-2.5 w-2.5 rounded-full border ${getAgendaStatusLegendColor(status)}`}
            />
            <span className="text-neutral-500">{label}</span>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
        </div>
      ) : (
        <AgendaGrid
          barbeiros={barbeirosVisiveis}
          agendamentos={agendamentosAtivos}
          bloqueios={bloqueios}
          servicos={servicos}
          data={selectedDate}
          intervaloSlots={intervaloSlots}
          agendaInicio={agendaInicio}
          agendaFim={agendaFim}
          onSlotClick={handleSlotClick}
          onAgendamentoClick={handleAgendamentoClick}
          onBloqueioClick={handleBloqueioClick}
          onAgendamentoMove={handleAgendamentoMove}
        />
      )}

      <AgendamentoFormModal
        open={formOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        onCancelAgendamento={handleCancelAgendamento}
        onDeleteAgendamento={handleRequestDeleteAgendamento}
        agendamento={editingAgendamento}
        prefilled={prefilled}
        agendamentos={todosAgendamentos}
        bloqueios={bloqueios}
        clientes={clientes}
        barbeiros={barbeiros}
        servicos={servicos}
        intervaloSlots={intervaloSlots}
        formKey={formKey}
        onCreateCliente={createCliente}
        lockBarbeiroId={linkedBarbeiroId ?? undefined}
      />

      <BloqueioHorarioFormModal
        open={bloqueioFormOpen}
        onClose={handleCloseBloqueioForm}
        onSubmit={handleSubmitBloqueio}
        barbeiros={barbeiros}
        prefilled={bloqueioPrefilled}
      />

      <BloqueioDetalheModal
        open={!!selectedBloqueio && !cancelBloqueioConfirmOpen}
        bloqueio={selectedBloqueio}
        onClose={handleCloseBloqueioDetalhe}
        onCancelBloqueio={handleRequestCancelBloqueio}
      />

      <ConfirmDialog
        open={cancelBloqueioConfirmOpen}
        onClose={() => {
          if (!isCancelingBloqueio) setCancelBloqueioConfirmOpen(false)
        }}
        onConfirm={handleConfirmCancelBloqueio}
        title="Cancelar bloqueio"
        description={
          selectedBloqueio?.tipo === 'fixo'
            ? `Tem certeza que deseja cancelar o bloqueio "${selectedBloqueio.motivo}"? Ele deixará de valer em todas as semanas.`
            : `Tem certeza que deseja cancelar o bloqueio "${selectedBloqueio?.motivo}"?`
        }
        confirmLabel="Cancelar bloqueio"
        cancelLabel="Voltar"
        confirmVariant="danger"
        isLoading={isCancelingBloqueio}
      />

      <NovoItemAgendaDialog
        open={!!novoItemPrompt}
        onClose={() => setNovoItemPrompt(null)}
        onSelectAgendamento={openAgendamentoFromPrompt}
        onSelectBloqueio={openBloqueioFromPrompt}
      />

      <ConfirmDialog
        open={!!remarcarPrompt}
        onClose={() => setRemarcarPrompt(null)}
        onConfirm={handleConfirmRemarcar}
        title="Remarcar cliente"
        description={
          remarcarPrompt
            ? `Deseja remarcar ${remarcarPrompt.clienteNome}? Você poderá escolher uma nova data e horário.`
            : ''
        }
        confirmLabel="Sim, remarcar"
        cancelLabel="Não"
        confirmVariant="primary"
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDeleteAgendamento}
        title="Excluir agendamento"
        description="Esta ação remove o agendamento de forma permanente. Se houver lançamentos financeiros ligados a ele, eles também serão excluídos."
        confirmLabel="Excluir"
        cancelLabel="Voltar"
        confirmVariant="danger"
        isLoading={isDeleting}
      />

      <AgendamentoMoveModal
        open={!!pendingMove}
        agendamento={pendingMove?.agendamento ?? null}
        barbeiroNome={pendingMoveBarbeiro?.nome ?? ''}
        novoHorario={pendingMove?.horario ?? ''}
        isLoading={isMoving}
        onClose={() => setPendingMove(null)}
        onConfirm={handleConfirmMove}
      />
    </div>
  )
}
