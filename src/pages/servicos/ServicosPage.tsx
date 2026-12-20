import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { ServicoFormModal } from '@/components/servicos/ServicoFormModal'
import { ServicosTable } from '@/components/servicos/ServicosTable'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { useAuth } from '@/hooks/useAuth'
import { useBarbeiros } from '@/hooks/useBarbeiros'
import { useServicos } from '@/hooks/useServicos'
import { ApiError } from '@/services/api/client'
import type { Servico, ServicoFormData } from '@/types/servico'
import { getLinkedBarbeiroId, isProfissional } from '@/utils/profissional'

export function ServicosPage() {
  const { user } = useAuth()
  const linkedBarbeiroId = getLinkedBarbeiroId(user)
  const canDelete = !isProfissional(user)
  const {
    servicos,
    total,
    page,
    pageSize,
    setPage,
    search,
    setSearch,
    isLoading,
    createServico,
    updateServico,
    setServicoAtivo,
    deleteServico,
  } = useServicos(user?.empresaId ?? '')

  const { barbeiros } = useBarbeiros(user?.empresaId ?? '')

  const barbeiroOptions = useMemo(() => {
    const options = barbeiros.map(({ id, nome }) => ({ id, nome }))
    if (!linkedBarbeiroId) return options
    return options.filter((b) => b.id === linkedBarbeiroId)
  }, [barbeiros, linkedBarbeiroId])

  const [formOpen, setFormOpen] = useState(false)
  const [editingServico, setEditingServico] = useState<Servico | undefined>()
  const [togglingServico, setTogglingServico] = useState<Servico | undefined>()
  const [deletingServico, setDeletingServico] = useState<Servico | undefined>()
  const [blockedDelete, setBlockedDelete] = useState<{
    servico: Servico
    message: string
  }>()
  const [isToggling, setIsToggling] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDeactivatingBlocked, setIsDeactivatingBlocked] = useState(false)

  function handleOpenCreate() {
    setEditingServico(undefined)
    setFormOpen(true)
  }

  function handleOpenEdit(servico: Servico) {
    setEditingServico(servico)
    setFormOpen(true)
  }

  function handleCloseForm() {
    setFormOpen(false)
    setEditingServico(undefined)
  }

  async function handleSubmit(data: ServicoFormData) {
    const payload: ServicoFormData = linkedBarbeiroId
      ? { ...data, barbeirosDisponiveis: [linkedBarbeiroId] }
      : data

    if (editingServico) {
      await updateServico(editingServico.id, payload)
    } else {
      await createServico(payload)
    }
  }

  async function handleConfirmToggle() {
    if (!togglingServico) return
    setIsToggling(true)
    try {
      await setServicoAtivo(togglingServico.id, !togglingServico.ativo)
      setTogglingServico(undefined)
    } finally {
      setIsToggling(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deletingServico) return

    setIsDeleting(true)
    try {
      await deleteServico(deletingServico.id)
      setDeletingServico(undefined)
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Não foi possível excluir este serviço.'
      setBlockedDelete({ servico: deletingServico, message })
      setDeletingServico(undefined)
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleDeactivateBlocked() {
    if (!blockedDelete) return

    setIsDeactivatingBlocked(true)
    try {
      await setServicoAtivo(blockedDelete.servico.id, false)
      setBlockedDelete(undefined)
    } finally {
      setIsDeactivatingBlocked(false)
    }
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-neutral-500">
            {total} {total === 1 ? 'serviço cadastrado' : 'serviços cadastrados'}
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-3 sm:min-w-0 sm:flex-1 sm:grid-cols-[minmax(0,1fr)_minmax(10rem,14rem)] sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nome..."
          />
          <Button onClick={handleOpenCreate} className="w-full">
            <Plus className="h-4 w-4" />
            Novo Serviço
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-neutral-200">
          <ServicosTable
            servicos={servicos}
            onEdit={handleOpenEdit}
            onToggleAtivo={setTogglingServico}
            onDelete={canDelete ? setDeletingServico : undefined}
          />
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={setPage}
          />
        </div>
      )}

      <ServicoFormModal
        open={formOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        servico={editingServico}
        barbeiros={barbeiroOptions}
        defaultBarbeiroIds={linkedBarbeiroId ? [linkedBarbeiroId] : undefined}
      />

      <ConfirmDialog
        open={!!togglingServico}
        onClose={() => setTogglingServico(undefined)}
        onConfirm={handleConfirmToggle}
        title={togglingServico?.ativo ? 'Inativar serviço' : 'Ativar serviço'}
        description={
          togglingServico?.ativo
            ? `"${togglingServico.nome}" deixará de aparecer em novos agendamentos e na lista de espera. Agendamentos já finalizados continuam mostrando o serviço.`
            : `"${togglingServico?.nome}" voltará a aparecer em novos agendamentos e na lista de espera.`
        }
        confirmLabel={togglingServico?.ativo ? 'Inativar' : 'Ativar'}
        confirmVariant="primary"
        isLoading={isToggling}
      />

      <ConfirmDialog
        open={!!deletingServico}
        onClose={() => setDeletingServico(undefined)}
        onConfirm={handleConfirmDelete}
        title="Excluir serviço"
        description={`Tem certeza que deseja excluir "${deletingServico?.nome}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        isLoading={isDeleting}
      />

      <Modal
        open={!!blockedDelete}
        onClose={() => setBlockedDelete(undefined)}
        title="Não foi possível excluir"
      >
        {blockedDelete && (
          <div className="space-y-4">
            <p className="text-sm text-neutral-600">{blockedDelete.message}</p>
            <p className="text-sm text-neutral-500">
              Deseja desativar "{blockedDelete.servico.nome}" agora? Ele deixa de
              aparecer no cadastro de novos agendamentos, mas permanece nos
              finalizados.
            </p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setBlockedDelete(undefined)}
                disabled={isDeactivatingBlocked}
                className="w-full sm:w-auto"
              >
                Fechar
              </Button>
              {blockedDelete.servico.ativo && (
                <Button
                  type="button"
                  onClick={handleDeactivateBlocked}
                  isLoading={isDeactivatingBlocked}
                  className="w-full sm:w-auto"
                >
                  Desativar serviço
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
