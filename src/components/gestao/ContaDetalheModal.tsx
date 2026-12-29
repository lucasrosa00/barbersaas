import { useEffect, useState } from 'react'
import { KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { getPlanoLabel } from '@/constants/assinatura'
import { getMetodoPagamentoLabel } from '@/constants/metodoPagamento'
import { gestaoService } from '@/services/gestao/gestaoService'
import type { Conta, ContaDetalhe, ContaUsuario } from '@/types/assinatura'
import { formatCurrency } from '@/utils/formatCurrency'
import { formatDateBR } from '@/utils/formatDate'

const PAPEL_LABEL: Record<ContaUsuario['role'], string> = {
  owner: 'Responsável',
  admin: 'Administrador',
  profissional: 'Profissional',
}

interface ContaDetalheModalProps {
  conta: Conta
  onClose: () => void
  onRedefinirSenha: (usuario: ContaUsuario) => void
}

export function ContaDetalheModal({ conta, onClose, onRedefinirSenha }: ContaDetalheModalProps) {
  const [detalhe, setDetalhe] = useState<ContaDetalhe | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true
    gestaoService
      .getDetalhe(conta.empresaId)
      .then((data) => ativo && setDetalhe(data))
      .catch((error: unknown) => {
        if (ativo) setErro(error instanceof Error ? error.message : 'Não foi possível carregar')
      })
    return () => {
      ativo = false
    }
  }, [conta.empresaId])

  return (
    <Modal open onClose={onClose} title={conta.nomeEmpresa}>
      {erro && <p className="text-sm text-red-700">{erro}</p>}
      {!erro && !detalhe && <p className="text-sm text-neutral-500">Carregando...</p>}

      {detalhe && (
        <div className="space-y-6">
          <section>
            <h3 className="text-sm font-semibold text-neutral-900">Acessos</h3>
            <ul className="mt-2 divide-y divide-neutral-200">
              {detalhe.usuarios.map((usuario) => (
                <li
                  key={usuario.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 text-sm">
                    <p className="font-medium text-neutral-900">
                      {usuario.nome}{' '}
                      <span className="font-normal text-neutral-500">
                        ({PAPEL_LABEL[usuario.role]})
                      </span>
                    </p>
                    <p className="break-all text-neutral-500">{usuario.email}</p>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={() => onRedefinirSenha(usuario)}
                    className="shrink-0 px-3 py-2"
                  >
                    <KeyRound className="h-4 w-4" aria-hidden />
                    Nova senha
                  </Button>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-neutral-900">Pagamentos</h3>
            {detalhe.pagamentos.length === 0 ? (
              <p className="mt-2 text-sm text-neutral-500">Nenhum pagamento registrado.</p>
            ) : (
              <ul className="mt-2 divide-y divide-neutral-200">
                {detalhe.pagamentos.map((pagamento) => (
                  <li key={pagamento.id} className="py-3 text-sm">
                    <div className="flex justify-between gap-4 font-medium text-neutral-900">
                      <span>
                        {formatDateBR(pagamento.dataPagamento)}, plano{' '}
                        {getPlanoLabel(pagamento.plano).toLowerCase()}
                      </span>
                      <span>{formatCurrency(pagamento.valor)}</span>
                    </div>
                    <p className="mt-0.5 text-neutral-500">
                      {getMetodoPagamentoLabel(pagamento.metodoPagamento)}, válido até{' '}
                      {formatDateBR(pagamento.dataVencimento)}
                    </p>
                    {pagamento.observacao && (
                      <p className="mt-0.5 text-neutral-500">{pagamento.observacao}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </Modal>
  )
}
