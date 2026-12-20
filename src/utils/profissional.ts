import type { Usuario } from '@/types/auth'

export function isProfissional(
  user: Pick<Usuario, 'role'> | null | undefined,
): boolean {
  return user?.role === 'profissional'
}

export function getLinkedBarbeiroId(
  user: Pick<Usuario, 'role' | 'barbeiroId'> | null | undefined,
): string | null {
  if (!isProfissional(user)) return null
  return user?.barbeiroId ?? null
}
