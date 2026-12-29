import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  getPagamentoPadrao,
  PagamentoFields,
  pagamentoSchema,
} from '@/components/gestao/PagamentoFields'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { TIPOS_EMPRESA } from '@/constants/tipoEmpresa'
import { gestaoService } from '@/services/gestao/gestaoService'
import type { AssinaturaPrevia, ContaCriada, CriarContaData } from '@/types/assinatura'
import type { TipoEmpresa } from '@/types/empresaConfig'

const novaContaSchema = pagamentoSchema.extend({
  nomeEmpresa: z.string().trim().min(1, 'Informe o nome da empresa').max(200),
  tipoEmpresa: z.custom<TipoEmpresa>((valor) => !!valor, 'Selecione o tipo de empresa'),
  telefone: z.string().trim().min(1, 'Informe o telefone').max(30, 'Telefone muito longo'),
  endereco: z.string().trim().max(300),
  responsavelNome: z.string().trim().min(1, 'Informe o nome da responsável').max(200),
  responsavelEmail: z.string().trim().email('E-mail inválido').max(200),
  criarProfissional: z.boolean(),
})

interface NovaContaModalProps {
  onClose: () => void
  onCriada: (criada: ContaCriada) => void
}

export function NovaContaModal({ onClose, onCriada }: NovaContaModalProps) {
  const [erro, setErro] = useState<string | null>(null)
  const [previa, setPrevia] = useState<AssinaturaPrevia | null>(null)
  const form = useForm<CriarContaData>({
    resolver: zodResolver(novaContaSchema),
    defaultValues: {
      ...getPagamentoPadrao(),
      nomeEmpresa: '',
      tipoEmpresa: '' as TipoEmpresa,
      telefone: '',
      endereco: '',
      responsavelNome: '',
      responsavelEmail: '',
      criarProfissional: true,
    },
  })
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form

  async function onSubmit(data: CriarContaData) {
    setErro(null)
    try {
      onCriada(await gestaoService.create(data))
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível criar a conta')
    }
  }

  return (
    <Modal open onClose={onClose} title="Nova conta">
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
            <label className="flex items-start gap-2.5 text-sm text-neutral-700">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-neutral-900"
                {...register('criarProfissional')}
              />
              <span>
                Ela também atende clientes
                <span className="block text-xs text-neutral-500">
                  Já cria a agenda dela, de segunda a sábado, das 8h às 18h. Pode ser alterado depois.
                </span>
              </span>
            </label>
            <p className="text-xs text-neutral-500">
              A senha é gerada ao salvar e aparece uma única vez.
            </p>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-neutral-900">Assinatura</legend>
            <PagamentoFields onPreviaChange={setPrevia} />
          </fieldset>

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
              isLoading={isSubmitting}
              disabled={!previa}
              className="w-full sm:w-auto"
            >
              Criar conta
            </Button>
          </FormActions>
        </form>
      </FormProvider>
    </Modal>
  )
}
