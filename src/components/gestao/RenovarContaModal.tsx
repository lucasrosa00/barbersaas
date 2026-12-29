import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import {
  getPagamentoPadrao,
  PagamentoFields,
  pagamentoSchema,
} from '@/components/gestao/PagamentoFields'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { Modal } from '@/components/ui/Modal'
import { gestaoService } from '@/services/gestao/gestaoService'
import type { AssinaturaPrevia, Conta, PagamentoFormData } from '@/types/assinatura'
import { formatDateBR } from '@/utils/formatDate'

function getExplicacao(conta: Conta): string {
  if (conta.situacao === 'desativada')
    return 'A conta volta a funcionar com todos os dados. O período conta a partir do pagamento.'
  if (!conta.dataVencimento)
    return 'Esta conta ainda não tem vencimento. O período conta a partir do pagamento.'

  const vencimento = formatDateBR(conta.dataVencimento)
  return conta.situacao === 'em_dia' || conta.situacao === 'vence_em_breve'
    ? `Vence em ${vencimento}. O novo período é somado a essa data.`
    : `Venceu em ${vencimento}. O novo período conta a partir do pagamento.`
}

interface RenovarContaModalProps {
  conta: Conta
  onClose: () => void
  onRenovada: () => void
}

export function RenovarContaModal({ conta, onClose, onRenovada }: RenovarContaModalProps) {
  const reativar = conta.situacao === 'desativada'
  const [erro, setErro] = useState<string | null>(null)
  const [previa, setPrevia] = useState<AssinaturaPrevia | null>(null)
  const [versao, setVersao] = useState(0)
  const form = useForm<PagamentoFormData>({
    resolver: zodResolver(pagamentoSchema),
    defaultValues: getPagamentoPadrao(conta.plano ?? undefined),
  })

  async function onSubmit(data: PagamentoFormData) {
    if (!previa) return
    setErro(null)
    try {
      await gestaoService.renovar(conta.empresaId, {
        ...data,
        vencimentoPrevisto: previa.dataVencimento,
      })
      onRenovada()
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível renovar a conta')
      setVersao((atual) => atual + 1)
    }
  }

  return (
    <Modal open onClose={onClose} title={reativar ? 'Reativar conta' : 'Renovar assinatura'}>
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <p className="font-medium text-neutral-900">{conta.nomeEmpresa}</p>
            <p className="mt-1 text-sm text-neutral-500">{getExplicacao(conta)}</p>
          </div>

          <PagamentoFields
            empresaId={conta.empresaId}
            versao={versao}
            onPreviaChange={setPrevia}
          />

          {erro && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {erro}
            </p>
          )}

          <FormActions>
            <Button type="button" variant="secondary" onClick={onClose} className="w-full sm:w-auto">
              Cancelar
            </Button>
            <Button
              type="submit"
              isLoading={form.formState.isSubmitting}
              disabled={!previa}
              className="w-full sm:w-auto"
            >
              {reativar ? 'Reativar' : 'Renovar'}
            </Button>
          </FormActions>
        </form>
      </FormProvider>
    </Modal>
  )
}
