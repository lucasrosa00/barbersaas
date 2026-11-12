import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { DatePickerField } from '@/components/ui/DatePickerField'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { TIPOS_CLIENTE } from '@/constants/tipoCliente'
import type { Cliente, ClienteFormData, TipoCliente } from '@/types/cliente'

const tipoClienteValues = TIPOS_CLIENTE.map((item) => item.value) as [
  TipoCliente,
  ...TipoCliente[],
]

interface ClienteFormProps {
  defaultValues?: Cliente
  onSubmit: (data: ClienteFormData) => void
  onCancel: () => void
  submitLabel?: string
  showTipoCliente?: boolean
}

export function ClienteForm({
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel = 'Salvar',
  showTipoCliente = false,
}: ClienteFormProps) {
  const clienteSchema = z.object({
    nome: z.string().min(1, 'Nome é obrigatório'),
    telefone: z.string().min(1, 'Telefone é obrigatório'),
    dataNascimento: z.string().optional(),
    observacoes: z.string(),
    tipoCliente: showTipoCliente
      ? z.enum(tipoClienteValues, {
          required_error: 'Selecione o tipo de cliente',
        })
      : z.enum(tipoClienteValues).optional().nullable(),
  })

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ClienteFormData>({
    resolver: zodResolver(clienteSchema),
    defaultValues: {
      nome: defaultValues?.nome ?? '',
      telefone: defaultValues?.telefone ?? '',
      dataNascimento: defaultValues?.dataNascimento ?? '',
      observacoes: defaultValues?.observacoes ?? '',
      tipoCliente: defaultValues?.tipoCliente ?? undefined,
    },
  })

  function handleFormSubmit(data: ClienteFormData) {
    onSubmit({
      ...data,
      dataNascimento: data.dataNascimento?.trim() || undefined,
      tipoCliente: showTipoCliente ? data.tipoCliente : null,
    })
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Input
        label="Nome"
        placeholder="Nome completo"
        error={errors.nome?.message}
        {...register('nome')}
      />

      <Input
        label="Telefone"
        placeholder="(00) 00000-0000"
        error={errors.telefone?.message}
        {...register('telefone')}
      />

      {showTipoCliente && (
        <Select
          label="Tipo de cliente"
          error={errors.tipoCliente?.message}
          options={TIPOS_CLIENTE.map((item) => ({
            value: item.value,
            label: item.label,
          }))}
          placeholder="Selecione"
          {...register('tipoCliente')}
        />
      )}

      <Controller
        name="dataNascimento"
        control={control}
        render={({ field }) => (
          <DatePickerField
            label="Data de nascimento (opcional)"
            value={field.value ?? ''}
            onChange={field.onChange}
            error={errors.dataNascimento?.message}
            clearable
            placeholder="dd/mm/aaaa"
          />
        )}
      />

      <Textarea
        label="Observações"
        placeholder="Informações adicionais sobre o cliente"
        error={errors.observacoes?.message}
        {...register('observacoes')}
      />

      <FormActions>
        <Button type="button" variant="secondary" onClick={onCancel} className="w-full sm:w-auto">
          Cancelar
        </Button>
        <Button type="submit" isLoading={isSubmitting} className="w-full sm:w-auto">
          {submitLabel}
        </Button>
      </FormActions>
    </form>
  )
}
