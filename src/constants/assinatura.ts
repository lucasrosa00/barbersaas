import type { PlanoAssinatura, SituacaoAssinatura } from '@/types/assinatura'

export const PLANOS_ASSINATURA = [
  { value: 'mensal', label: 'Mensal' },
  { value: 'semestral', label: 'Semestral' },
  { value: 'anual', label: 'Anual' },
] as const satisfies { value: PlanoAssinatura; label: string }[]

export const SITUACAO_LABEL: Record<SituacaoAssinatura, string> = {
  sem_vencimento: 'Sem vencimento',
  em_dia: 'Em dia',
  vence_em_breve: 'Vence em breve',
  em_tolerancia: 'Em tolerância',
  bloqueada: 'Bloqueada',
  desativada: 'Desativada',
}

export function getPlanoLabel(plano?: PlanoAssinatura | null): string {
  return PLANOS_ASSINATURA.find((item) => item.value === plano)?.label ?? '—'
}
