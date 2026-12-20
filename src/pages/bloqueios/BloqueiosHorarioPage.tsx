import { useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { BloqueioHorarioFormModal } from '@/components/bloqueios/BloqueioHorarioFormModal'
import { BloqueiosFilters } from '@/components/bloqueios/BloqueiosFilters'
import { BloqueiosList } from '@/components/bloqueios/BloqueiosList'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { useAuth } from '@/hooks/useAuth'
import { useBarbeiros } from '@/hooks/useBarbeiros'
import { useBloqueiosHorario } from '@/hooks/useBloqueiosHorario'
import type { BloqueioHorario, BloqueioHorarioFormData } from '@/types/bloqueioHorario'
import { getLinkedBarbeiroId } from '@/utils/profissional'

export function BloqueiosHorarioPage() {
  const { user } = useAuth()
  const empresaId = user?.empresaId ?? ''
  const linkedBarbeiroId = getLinkedBarbeiroId(user)

  const {
    bloqueios,
    total,
    page,
    pageSize,
    setPage,
    filtros,
    isLoading,
    createBloqueio,
    updateBloqueio,
    deleteBloqueio,
    updateFiltro,
    limparFiltros,
  } = useBloqueiosHorario(empresaId)

  const { barbeiros } = useBarbeiros(empresaId)
  const barbeirosForm = useMemo(
    () =>
      linkedBarbeiroId
        ? barbeiros.filter((b) => b.id === linkedBarbeiroId)
        : barbeiros,
    [barbeiros, linkedBarbeiroId],
  )

  const [formOpen, setFormOpen] = useState(false)
  const [editingBloqueio, setEditingBloqueio] = useState<BloqueioHorario | undefined>()
  const [deletingBloqueio, setDeletingBloqueio] = useState<BloqueioHorario | undefined>()

  useEffect(() => {
    if (linkedBarbeiroId && filtros.barbeiroId !== linkedBarbeiroId) {
      updateFiltro('barbeiroId', linkedBarbeiroId)
    }
  }, [linkedBarbeiroId, filtros.barbeiroId, updateFiltro])

  function handleOpenCreate() {
    setEditingBloqueio(undefined)
    setFormOpen(true)
  }

  function handleOpenEdit(bloqueio: BloqueioHorario) {
    setEditingBloqueio(bloqueio)
    setFormOpen(true)
  }

  function handleCloseForm() {
    setFormOpen(false)
    setEditingBloqueio(undefined)
  }

  async function handleSubmit(data: BloqueioHorarioFormData) {
    if (editingBloqueio) {
      await updateBloqueio(editingBloqueio.id, data)
    } else {
      await createBloqueio(data)
    }
  }

  async function handleConfirmDelete() {
    if (deletingBloqueio) {
      await deleteBloqueio(deletingBloqueio.id)
      setDeletingBloqueio(undefined)
    }
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-neutral-500">
            {total}{' '}
            {total === 1 ? 'bloqueio cadastrado' : 'bloqueios cadastrados'}
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            Bloqueios fixos repetem semanalmente; pontuais valem apenas na data
            informada.
          </p>
        </div>

        <Button onClick={handleOpenCreate} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Novo bloqueio
        </Button>
      </div>

      <BloqueiosFilters
        filtros={filtros}
        barbeiros={barbeiros}
        hideBarbeiroFilter={!!linkedBarbeiroId}
        onUpdate={updateFiltro}
        onLimpar={limparFiltros}
      />

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
        </div>
      ) : (
        <div>
          <BloqueiosList
            bloqueios={bloqueios}
            onEdit={handleOpenEdit}
            onDelete={setDeletingBloqueio}
          />
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={setPage}
            className="mt-3 rounded-xl border border-neutral-200 md:mt-0 md:rounded-none md:rounded-b-xl"
          />
        </div>
      )}

      <BloqueioHorarioFormModal
        open={formOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        barbeiros={barbeirosForm}
        bloqueio={editingBloqueio}
        prefilled={
          linkedBarbeiroId && !editingBloqueio
            ? { barbeiroId: linkedBarbeiroId }
            : undefined
        }
      />

      <ConfirmDialog
        open={!!deletingBloqueio}
        onClose={() => setDeletingBloqueio(undefined)}
        onConfirm={handleConfirmDelete}
        title="Excluir bloqueio"
        description={`Tem certeza que deseja excluir o bloqueio "${deletingBloqueio?.motivo}"?`}
        confirmLabel="Excluir"
      />
    </div>
  )
}
