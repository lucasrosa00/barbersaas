import { Repeat } from 'lucide-react'
import { getDiaLabel } from '@/constants/diasSemana'
import { getTipoBloqueioLabel } from '@/constants/tipoBloqueio'
import { labels } from '@/constants/terminology'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import type { BloqueioHorario } from '@/types/bloqueioHorario'
import { formatDateBR } from '@/utils/formatDate'

interface BloqueioDetalheModalProps {
  open: boolean
  bloqueio: BloqueioHorario | null
  onClose: () => void
  onCancelBloqueio: () => void
}

function periodoLabel(bloqueio: BloqueioHorario) {
  if (bloqueio.tipo === 'fixo' && bloqueio.dia) {
    return `Toda ${getDiaLabel(bloqueio.dia).toLowerCase()}`
  }
  if (bloqueio.data) {
    return formatDateBR(bloqueio.data)
  }
  return '—'
}

export function BloqueioDetalheModal({
  open,
  bloqueio,
  onClose,
  onCancelBloqueio,
}: BloqueioDetalheModalProps) {
  return (
    <Modal open={open && !!bloqueio} onClose={onClose} title="Detalhes do bloqueio">
      {bloqueio && (
        <div className="space-y-4">
          <dl className="space-y-3 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-neutral-500">{labels.professional.one}</dt>
              <dd className="text-right font-medium text-neutral-900">
                {bloqueio.barbeiroNome}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-neutral-500">Tipo</dt>
              <dd className="inline-flex items-center gap-1 text-right font-medium text-neutral-900">
                {bloqueio.tipo === 'fixo' && <Repeat className="h-3.5 w-3.5" />}
                {getTipoBloqueioLabel(bloqueio.tipo)}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-neutral-500">Quando</dt>
              <dd className="text-right font-medium text-neutral-900">
                {periodoLabel(bloqueio)}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-neutral-500">Horário</dt>
              <dd className="text-right font-medium text-neutral-900">
                {bloqueio.horarioInicio} — {bloqueio.horarioFim}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-neutral-500">Motivo</dt>
              <dd className="max-w-[70%] text-right font-medium text-neutral-900">
                {bloqueio.motivo}
              </dd>
            </div>
          </dl>

          {bloqueio.tipo === 'fixo' && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Este bloqueio é fixo e se repete toda semana. Cancelar remove o
              bloqueio de todos os dias.
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="w-full sm:w-auto"
            >
              Fechar
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={onCancelBloqueio}
              className="w-full sm:w-auto"
            >
              Cancelar bloqueio
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
