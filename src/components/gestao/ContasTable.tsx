import { Eye, Pencil, PowerOff, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MobileCardActions } from '@/components/ui/MobileCardActions'
import { getPlanoLabel, SITUACAO_LABEL } from '@/constants/assinatura'
import type { Conta, SituacaoAssinatura } from '@/types/assinatura'
import { formatDateBR } from '@/utils/formatDate'

const SITUACAO_CLASSE: Record<SituacaoAssinatura, string> = {
  sem_vencimento: 'border-neutral-300 bg-white text-neutral-600',
  em_dia: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  vence_em_breve: 'border-amber-300 bg-amber-50 text-amber-900',
  em_tolerancia: 'border-orange-300 bg-orange-50 text-orange-900',
  bloqueada: 'border-red-200 bg-red-50 text-red-800',
  desativada: 'border-neutral-300 bg-neutral-200 text-neutral-700',
}

interface ContasTableProps {
  contas: Conta[]
  onRenovar: (conta: Conta) => void
  onEditar: (conta: Conta) => void
  onDetalhes: (conta: Conta) => void
  onDesativar: (conta: Conta) => void
}

type AcoesProps = Omit<ContasTableProps, 'contas'> & { conta: Conta }

const ICONE_CLASSE =
  'rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900'

function Acoes({ conta, onRenovar, onEditar, onDetalhes, onDesativar }: AcoesProps) {
  const desativada = conta.situacao === 'desativada'

  return (
    <>
      <Button variant="secondary" onClick={() => onRenovar(conta)} className="mr-1 px-3 py-1.5">
        <RefreshCw className="h-3.5 w-3.5" aria-hidden />
        {desativada ? 'Reativar' : 'Renovar'}
      </Button>
      <button
        type="button"
        onClick={() => onDetalhes(conta)}
        className={ICONE_CLASSE}
        aria-label={`Acessos e pagamentos de ${conta.nomeEmpresa}`}
        title="Acessos e pagamentos"
      >
        <Eye className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onEditar(conta)}
        className={ICONE_CLASSE}
        aria-label={`Editar ${conta.nomeEmpresa}`}
        title="Editar"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onDesativar(conta)}
        disabled={desativada}
        className={`${ICONE_CLASSE} disabled:invisible`}
        aria-label={`Desativar ${conta.nomeEmpresa}`}
        title="Desativar"
      >
        <PowerOff className="h-4 w-4" />
      </button>
    </>
  )
}

function SituacaoBadge({ situacao }: { situacao: SituacaoAssinatura }) {
  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${SITUACAO_CLASSE[situacao]}`}
    >
      {SITUACAO_LABEL[situacao]}
    </span>
  )
}

function Vencimento({ conta }: { conta: Conta }) {
  if (!conta.dataVencimento) return <span className="text-neutral-500">Não informado</span>

  return (
    <>
      <span className="text-neutral-900">{formatDateBR(conta.dataVencimento)}</span>
      {conta.situacao === 'em_tolerancia' && conta.ultimoDiaDeAcesso && (
        <span className="block text-xs text-orange-800">
          Acesso até {formatDateBR(conta.ultimoDiaDeAcesso)}
        </span>
      )}
    </>
  )
}

export function ContasTable({ contas, ...acoes }: ContasTableProps) {
  if (contas.length === 0) {
    return (
      <p className="bg-white px-6 py-16 text-center text-sm text-neutral-500">
        Nenhuma conta encontrada.
      </p>
    )
  }

  return (
    <>
      <ul className="divide-y divide-neutral-200 bg-white md:hidden">
        {contas.map((conta) => (
          <li key={conta.empresaId} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-neutral-900">{conta.nomeEmpresa}</p>
                <p className="text-sm text-neutral-500">{conta.responsavelNome ?? 'Sem responsável'}</p>
              </div>
              <SituacaoBadge situacao={conta.situacao} />
            </div>
            <dl className="my-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-neutral-500">Plano</dt>
                <dd className="text-neutral-900">{getPlanoLabel(conta.plano)}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Vencimento</dt>
                <dd>
                  <Vencimento conta={conta} />
                </dd>
              </div>
            </dl>
            <MobileCardActions>
              <Acoes conta={conta} {...acoes} />
            </MobileCardActions>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto bg-white md:block">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              {['Empresa', 'Responsável', 'Plano', 'Vencimento', 'Situação'].map((titulo) => (
                <th key={titulo} className="px-4 py-3 font-medium text-neutral-500">
                  {titulo}
                </th>
              ))}
              <th className="px-4 py-3 text-right font-medium text-neutral-500">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {contas.map((conta) => (
              <tr key={conta.empresaId} className="transition-colors hover:bg-neutral-50">
                <td className="px-4 py-3 font-medium text-neutral-900">{conta.nomeEmpresa}</td>
                <td className="px-4 py-3">
                  <span className="text-neutral-900">{conta.responsavelNome ?? 'Sem responsável'}</span>
                  <span className="block text-xs text-neutral-500">{conta.responsavelEmail}</span>
                </td>
                <td className="px-4 py-3 text-neutral-600">{getPlanoLabel(conta.plano)}</td>
                <td className="px-4 py-3">
                  <Vencimento conta={conta} />
                </td>
                <td className="px-4 py-3">
                  <SituacaoBadge situacao={conta.situacao} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Acoes conta={conta} {...acoes} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
