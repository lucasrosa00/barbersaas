import { useCallback, useState } from 'react'
import { AlertTriangle, Plus } from 'lucide-react'
import { ContaDetalheModal } from '@/components/gestao/ContaDetalheModal'
import { ContasTable } from '@/components/gestao/ContasTable'
import { EditarContaModal } from '@/components/gestao/EditarContaModal'
import { NovaContaModal } from '@/components/gestao/NovaContaModal'
import { RenovarContaModal } from '@/components/gestao/RenovarContaModal'
import { SenhaTemporariaModal } from '@/components/gestao/SenhaTemporariaModal'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { useContas } from '@/hooks/useContas'
import { gestaoService } from '@/services/gestao/gestaoService'
import type {
  Conta,
  ContasResumo,
  ContaUsuario,
  SenhaTemporaria,
  SituacaoAssinatura,
} from '@/types/assinatura'

const FILTROS: {
  situacao: SituacaoAssinatura | null
  label: string
  total: keyof ContasResumo
}[] = [
  { situacao: null, label: 'Todas', total: 'total' },
  { situacao: 'em_dia', label: 'Em dia', total: 'emDia' },
  { situacao: 'vence_em_breve', label: 'Vencem em 15 dias', total: 'venceEmBreve' },
  { situacao: 'em_tolerancia', label: 'Em tolerância', total: 'emTolerancia' },
  { situacao: 'bloqueada', label: 'Bloqueadas', total: 'bloqueadas' },
  { situacao: 'desativada', label: 'Desativadas', total: 'desativadas' },
  { situacao: 'sem_vencimento', label: 'Sem vencimento', total: 'semVencimento' },
]

type Dialogo =
  | { tipo: 'nova' }
  | { tipo: 'renovar' | 'editar' | 'detalhes' | 'desativar'; conta: Conta }
  | { tipo: 'senha'; conta: Conta; usuario: ContaUsuario }
  | { tipo: 'acesso'; acesso: SenhaTemporaria }

function contar(total: number, singular: string, plural: string): string {
  return `${total} ${total === 1 ? singular : plural}`
}

function getAlerta({ venceEmBreve, emTolerancia }: ContasResumo): string | null {
  const partes = [
    venceEmBreve > 0 && contar(venceEmBreve, 'conta vence', 'contas vencem') + ' nos próximos 15 dias',
    emTolerancia > 0 && contar(emTolerancia, 'conta vencida está', 'contas vencidas estão') + ' nos 7 dias de tolerância',
  ].filter(Boolean)

  return partes.length > 0 ? `${partes.join(' e ')}.` : null
}

export function AssinaturasPage() {
  const { data, erro, page, setPage, search, setSearch, situacao, setSituacao, reload } = useContas()
  const [dialogo, setDialogo] = useState<Dialogo | null>(null)
  const [processando, setProcessando] = useState(false)
  const [erroAcao, setErroAcao] = useState<string | null>(null)

  const fechar = useCallback(() => setDialogo(null), [])

  function concluir() {
    fechar()
    reload()
  }

  async function executar(acao: () => Promise<void>) {
    setProcessando(true)
    setErroAcao(null)
    try {
      await acao()
    } catch (error) {
      setErroAcao(error instanceof Error ? error.message : 'Não foi possível concluir')
      fechar()
    } finally {
      setProcessando(false)
    }
  }

  const alerta = data ? getAlerta(data.resumo) : null
  const mensagemErro = erroAcao ?? erro

  return (
    <div className="space-y-5">
      {data && !data.bloqueioAtivo && (
        <p className="rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-700">
          O bloqueio automático está desligado no servidor. Contas vencidas ou desativadas continuam
          com acesso até ele ser ligado.
        </p>
      )}

      {alerta && (
        <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {alerta}
        </p>
      )}

      {mensagemErro && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {mensagemErro}
          <Button
            variant="secondary"
            className="shrink-0 px-3 py-1.5"
            onClick={() => {
              setErroAcao(null)
              reload()
            }}
          >
            Atualizar
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar por empresa, responsável ou e-mail"
        />
        <Button onClick={() => setDialogo({ tipo: 'nova' })} className="shrink-0">
          <Plus className="h-4 w-4" aria-hidden />
          Nova conta
        </Button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por situação">
        {FILTROS.map((filtro) => {
          const selecionado = situacao === filtro.situacao
          return (
            <button
              key={filtro.label}
              type="button"
              aria-pressed={selecionado}
              onClick={() => setSituacao(filtro.situacao)}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                selecionado
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500'
              }`}
            >
              {filtro.label}{' '}
              <span className="font-semibold tabular-nums">{data?.resumo[filtro.total] ?? '–'}</span>
            </button>
          )
        })}
      </div>

      {data ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200">
          <ContasTable
            contas={data.contas.items}
            onRenovar={(conta) => setDialogo({ tipo: 'renovar', conta })}
            onEditar={(conta) => setDialogo({ tipo: 'editar', conta })}
            onDetalhes={(conta) => setDialogo({ tipo: 'detalhes', conta })}
            onDesativar={(conta) => setDialogo({ tipo: 'desativar', conta })}
          />
          <Pagination
            page={page}
            pageSize={data.contas.pageSize}
            total={data.contas.total}
            onPageChange={setPage}
          />
        </div>
      ) : (
        !erro && (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
          </div>
        )
      )}

      {dialogo?.tipo === 'nova' && (
        <NovaContaModal
          onClose={fechar}
          onCriada={({ acesso }) => {
            setDialogo({ tipo: 'acesso', acesso })
            reload()
          }}
        />
      )}
      {dialogo?.tipo === 'renovar' && (
        <RenovarContaModal conta={dialogo.conta} onClose={fechar} onRenovada={concluir} />
      )}
      {dialogo?.tipo === 'editar' && (
        <EditarContaModal conta={dialogo.conta} onClose={fechar} onSalva={concluir} />
      )}
      {dialogo?.tipo === 'detalhes' && (
        <ContaDetalheModal
          conta={dialogo.conta}
          onClose={fechar}
          onRedefinirSenha={(usuario) =>
            setDialogo({ tipo: 'senha', conta: dialogo.conta, usuario })
          }
        />
      )}
      {dialogo?.tipo === 'desativar' && (
        <ConfirmDialog
          open
          onClose={fechar}
          onConfirm={() =>
            executar(async () => {
              await gestaoService.desativar(dialogo.conta.empresaId)
              concluir()
            })
          }
          title="Desativar conta"
          description={`Todos os logins de "${dialogo.conta.nomeEmpresa}" perdem o acesso. Nenhum dado é apagado: ao reativar, tudo volta como estava, e o período conta a partir do novo pagamento.`}
          confirmLabel="Desativar"
          isLoading={processando}
        />
      )}
      {dialogo?.tipo === 'senha' && (
        <ConfirmDialog
          open
          onClose={fechar}
          onConfirm={() =>
            executar(async () => {
              const acesso = await gestaoService.redefinirSenha(
                dialogo.conta.empresaId,
                dialogo.usuario.id,
              )
              setDialogo({ tipo: 'acesso', acesso })
            })
          }
          title="Gerar nova senha"
          description={`A senha atual de ${dialogo.usuario.nome} deixa de funcionar assim que a nova for gerada.`}
          confirmLabel="Gerar senha"
          confirmVariant="primary"
          isLoading={processando}
        />
      )}
      {dialogo?.tipo === 'acesso' && (
        <SenhaTemporariaModal acesso={dialogo.acesso} onClose={fechar} />
      )}
    </div>
  )
}
