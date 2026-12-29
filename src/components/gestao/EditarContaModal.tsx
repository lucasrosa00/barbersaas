import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { DatePickerField } from '@/components/ui/DatePickerField'
import { FormActions } from '@/components/ui/FormActions'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { PLANOS_ASSINATURA } from '@/constants/assinatura'
import { TIPOS_EMPRESA } from '@/constants/tipoEmpresa'
import { gestaoService } from '@/services/gestao/gestaoService'
import type { Conta, PlanoAssinatura } from '@/types/assinatura'
import type { TipoEmpresa } from '@/types/empresaConfig'

interface EditarContaFormData {
  nomeEmpresa: string
  tipoEmpresa: string
  telefone: string
  endereco: string
  responsavelNome: string
  responsavelEmail: string
  plano: string
  dataVencimento: string
}

function criarSchema(conta: Conta) {
  const temResponsavel = conta.responsavelEmail !== null

  return z
    .object({
      nomeEmpresa: z.string().trim().min(1, 'Informe o nome da empresa').max(200),
      tipoEmpresa: z.string(),
      telefone: z.string().trim().min(1, 'Informe o telefone').max(30, 'Telefone muito longo'),
      endereco: z.string().trim().max(300),
      responsavelNome: temResponsavel
        ? z.string().trim().min(1, 'Informe o nome da responsável').max(200)
        : z.string(),
      responsavelEmail: temResponsavel
        ? z.string().trim().email('E-mail inválido').max(200)
        : z.string(),
      plano: z.string(),
      dataVencimento: z
        .string()
        .refine((data) => !!data || !conta.dataVencimento, 'O vencimento não pode ficar em branco'),
    })
    .refine((data) => !data.dataVencimento || !!data.plano, {
      path: ['plano'],
      message: 'Selecione o plano',
    })
}

interface EditarContaModalProps {
  conta: Conta
  onClose: () => void
  onSalva: () => void
}

export function EditarContaModal({ conta, onClose, onSalva }: EditarContaModalProps) {
  const temResponsavel = conta.responsavelEmail !== null
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditarContaFormData>({
    resolver: zodResolver(criarSchema(conta)),
    defaultValues: {
      nomeEmpresa: conta.nomeEmpresa,
      tipoEmpresa: conta.tipoEmpresa ?? '',
      telefone: conta.telefone,
      endereco: conta.endereco,
      responsavelNome: conta.responsavelNome ?? '',
      responsavelEmail: conta.responsavelEmail ?? '',
      plano: conta.plano ?? '',
      dataVencimento: conta.dataVencimento ?? '',
    },
  })

  async function onSubmit(data: EditarContaFormData) {
    setErro(null)
    try {
      await gestaoService.update(conta.empresaId, {
        ...data,
        tipoEmpresa: (data.tipoEmpresa || null) as TipoEmpresa | null,
        responsavelNome: temResponsavel ? data.responsavelNome : null,
        responsavelEmail: temResponsavel ? data.responsavelEmail : null,
        plano: (data.plano || null) as PlanoAssinatura | null,
        dataVencimento: data.dataVencimento || null,
      })
      onSalva()
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível salvar a conta')
    }
  }

  return (
    <Modal open onClose={onClose} title="Editar conta">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <fieldset className="space-y-4">
          <legend className="mb-3 text-sm font-semibold text-neutral-900">Assinatura</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Plano"
              placeholder="Selecione"
              options={[...PLANOS_ASSINATURA]}
              error={errors.plano?.message}
              {...register('plano')}
            />
            <Controller
              name="dataVencimento"
              control={control}
              render={({ field }) => (
                <DatePickerField
                  label="Vencimento"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.dataVencimento?.message}
                />
              )}
            />
          </div>
          <p className="text-xs text-neutral-500">
            Use para acertar a data. Para registrar um pagamento, use Renovar.
          </p>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-3 text-sm font-semibold text-neutral-900">Empresa</legend>
          <Input
            label="Nome da empresa"
            error={errors.nomeEmpresa?.message}
            {...register('nomeEmpresa')}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Tipo de empresa"
              placeholder="Selecione"
              options={[...TIPOS_EMPRESA]}
              error={errors.tipoEmpresa?.message}
              {...register('tipoEmpresa')}
            />
            <Input
              label="Telefone"
              type="tel"
              error={errors.telefone?.message}
              {...register('telefone')}
            />
          </div>
          <Input
            label="Endereço (opcional)"
            error={errors.endereco?.message}
            {...register('endereco')}
          />
        </fieldset>

        {temResponsavel && (
          <fieldset className="space-y-4">
            <legend className="mb-3 text-sm font-semibold text-neutral-900">
              Acesso da responsável
            </legend>
            <Input
              label="Nome"
              error={errors.responsavelNome?.message}
              {...register('responsavelNome')}
            />
            <Input
              label="E-mail de acesso"
              type="email"
              autoComplete="off"
              error={errors.responsavelEmail?.message}
              {...register('responsavelEmail')}
            />
          </fieldset>
        )}

        {erro && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {erro}
          </p>
        )}

        <FormActions>
          <Button type="button" variant="secondary" onClick={onClose} className="w-full sm:w-auto">
            Cancelar
          </Button>
          <Button type="submit" isLoading={isSubmitting} className="w-full sm:w-auto">
            Salvar
          </Button>
        </FormActions>
      </form>
    </Modal>
  )
}
