import { Filter, X } from 'lucide-react'
import type { HistoricoFiltros } from '@/types/historico'
import type { Cliente } from '@/types/cliente'
import { labels } from '@/constants/terminology'
import type { Barbeiro } from '@/types/barbeiro'
import { Button } from '@/components/ui/Button'
import { DatePickerField } from '@/components/ui/DatePickerField'
import { Select } from '@/components/ui/Select'
import { formatClienteNome } from '@/utils/formatClienteNome'

interface HistoricoFiltersProps {
  filtros: HistoricoFiltros
  clientes: Cliente[]
  barbeiros: Barbeiro[]
  hideBarbeiroFilter?: boolean
  onUpdate: <K extends keyof HistoricoFiltros>(
    key: K,
    value: HistoricoFiltros[K],
  ) => void
  onLimpar: () => void
}

export function HistoricoFilters({
  filtros,
  clientes,
  barbeiros,
  hideBarbeiroFilter = false,
  onUpdate,
  onLimpar,
}: HistoricoFiltersProps) {
  const temFiltrosAtivos =
    filtros.clienteId ||
    (!hideBarbeiroFilter && filtros.barbeiroId) ||
    filtros.dataInicio ||
    filtros.dataFim

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <div className="mb-4 flex items-center gap-2 text-sm font-medium text-neutral-600">
        <Filter className="h-4 w-4" />
        Filtros
      </div>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label="Cliente"
          value={filtros.clienteId}
          onChange={(e) => onUpdate('clienteId', e.target.value)}
          options={[
            { value: '', label: 'Todos os clientes' },
            ...clientes.map((c) => ({
              value: c.id,
              label: formatClienteNome(c.nome, c.tipoCliente),
            })),
          ]}
        />

        {!hideBarbeiroFilter && (
        <Select
          label={labels.professional.one}
          value={filtros.barbeiroId}
          onChange={(e) => onUpdate('barbeiroId', e.target.value)}
          options={[
            { value: '', label: labels.professional.all },
            ...barbeiros.map((b) => ({ value: b.id, label: b.nome })),
          ]}
        />
        )}

        <DatePickerField
          label="Data início"
          value={filtros.dataInicio}
          onChange={(value) => onUpdate('dataInicio', value)}
          clearable
          placeholder="Todas"
        />

        <DatePickerField
          label="Data fim"
          value={filtros.dataFim}
          onChange={(value) => onUpdate('dataFim', value)}
          clearable
          placeholder="Todas"
        />
      </div>

      {temFiltrosAtivos && (
        <div className="mt-4 flex justify-stretch sm:justify-end">
          <Button variant="ghost" onClick={onLimpar} className="w-full sm:w-auto">
            <X className="h-4 w-4" />
            Limpar filtros
          </Button>
        </div>
      )}
    </div>
  )
}
