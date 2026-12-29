import { useEffect, useRef, useState } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { z } from 'zod'
import { DatePickerField } from '@/components/ui/DatePickerField'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { PLANOS_ASSINATURA } from '@/constants/assinatura'
import { METODOS_PAGAMENTO } from '@/constants/metodoPagamento'
import { gestaoService } from '@/services/gestao/gestaoService'
import type { AssinaturaPrevia, PagamentoFormData } from '@/types/assinatura'
import { toLocalISODate } from '@/utils/datePicker'
import { formatDateBR } from '@/utils/formatDate'

export const pagamentoSchema = z.object({
  plano: z.enum(['mensal', 'semestral', 'anual']),
  valor: z.coerce.number().min(0, 'Valor não pode ser negativo').max(99_999.99, 'Valor inválido'),
  dataPagamento: z
    .string()
    .min(1, 'Informe a data do pagamento')
    .refine((data) => data <= toLocalISODate(new Date()), 'A data não pode ser futura'),
  metodoPagamento: z.enum(['pix', 'dinheiro', 'cartao_debito', 'cartao_credito']),
  observacao: z.string().max(500, 'Use até 500 caracteres'),
})

export function getPagamentoPadrao(plano: PagamentoFormData['plano'] = 'mensal'): PagamentoFormData {
  return {
    plano,
    valor: 0,
    dataPagamento: toLocalISODate(new Date()),
    metodoPagamento: 'pix',
    observacao: '',
  }
}

interface PagamentoFieldsProps {
  /** Conta em renovação; sem ela, o cálculo é o de uma conta nova. */
  empresaId?: string
  /** Mude o valor para recalcular a prévia. */
  versao?: number
  onPreviaChange: (previa: AssinaturaPrevia | null) => void
}

/** Usa o formulário do componente pai (FormProvider). */
export function PagamentoFields({ empresaId, versao = 0, onPreviaChange }: PagamentoFieldsProps) {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<PagamentoFormData>()
  const plano = watch('plano')
  const dataPagamento = watch('dataPagamento')
  const planoComValor = useRef<string | null>(null)
  const [previa, setPrevia] = useState<AssinaturaPrevia | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true

    function atualizar(valor: AssinaturaPrevia | null, mensagem: string | null = null) {
      setPrevia(valor)
      setErro(mensagem)
      onPreviaChange(valor)
    }

    atualizar(null)
    if (!dataPagamento) return

    gestaoService
      .getPrevia(plano, dataPagamento, empresaId)
      .then((resultado) => {
        if (!ativo) return
        atualizar(resultado)
        // Só sugere o valor ao trocar de plano, para não apagar um desconto digitado.
        if (planoComValor.current !== plano) {
          planoComValor.current = plano
          setValue('valor', resultado.valorPadrao)
        }
      })
      .catch(() => {
        if (ativo) atualizar(null, 'Não foi possível calcular o vencimento. Tente novamente.')
      })

    return () => {
      ativo = false
    }
  }, [plano, dataPagamento, empresaId, versao, onPreviaChange, setValue])

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Plano"
          options={[...PLANOS_ASSINATURA]}
          error={errors.plano?.message}
          {...register('plano')}
        />
        <Input
          label="Valor pago (R$)"
          type="number"
          step="0.01"
          min="0"
          error={errors.valor?.message}
          {...register('valor')}
        />
        <Controller
          name="dataPagamento"
          control={control}
          render={({ field }) => (
            <DatePickerField
              label="Data do pagamento"
              value={field.value}
              onChange={field.onChange}
              error={errors.dataPagamento?.message}
            />
          )}
        />
        <Select
          label="Forma de pagamento"
          options={[...METODOS_PAGAMENTO]}
          error={errors.metodoPagamento?.message}
          {...register('metodoPagamento')}
        />
      </div>

      <Input
        label="Observação (opcional)"
        error={errors.observacao?.message}
        {...register('observacao')}
      />

      <p
        aria-live="polite"
        className="rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-3 text-sm text-neutral-600"
      >
        {erro ?? (
          <>
            Novo vencimento:{' '}
            <strong className="font-semibold text-neutral-900">
              {previa ? formatDateBR(previa.dataVencimento) : 'calculando...'}
            </strong>
          </>
        )}
      </p>
    </div>
  )
}
