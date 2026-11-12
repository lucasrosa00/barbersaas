import { getTipoClienteLabel } from '@/constants/tipoCliente'
import type { TipoCliente } from '@/types/cliente'

export function formatClienteNome(
  nome: string,
  tipoCliente?: TipoCliente | null,
): string {
  const tipoLabel = getTipoClienteLabel(tipoCliente)
  return tipoLabel ? `${nome} (${tipoLabel})` : nome
}
