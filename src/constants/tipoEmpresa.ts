import type { TipoEmpresa } from '@/types/empresaConfig'

export const TIPOS_EMPRESA = [
  { value: 'odontologia', label: 'Odontologia' },
  { value: 'barbearia', label: 'Barbearia' },
  { value: 'tatuagem', label: 'Tatuagem' },
  { value: 'beleza', label: 'Beleza' },
] as const satisfies { value: TipoEmpresa; label: string }[]

export function getTipoEmpresaLabel(tipo?: TipoEmpresa | null): string {
  if (!tipo) return ''
  return TIPOS_EMPRESA.find((item) => item.value === tipo)?.label ?? tipo
}
