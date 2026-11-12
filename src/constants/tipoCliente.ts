import type { TipoCliente } from '@/types/cliente'

export const TIPOS_CLIENTE = [
  { value: 'particular', label: 'Particular' },
  { value: 'convenio', label: 'Convênio' },
] as const satisfies { value: TipoCliente; label: string }[]

export function getTipoClienteLabel(tipo?: TipoCliente | null): string {
  if (!tipo) return ''
  return TIPOS_CLIENTE.find((item) => item.value === tipo)?.label ?? tipo
}
