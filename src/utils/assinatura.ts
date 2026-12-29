const WHATSAPP_KEY = 'agenda_renovacao_whatsapp'

/** Guarda o número informado pela API para a tela de bloqueio, aberta já sem sessão. */
export function salvarWhatsAppRenovacao(numero: string): void {
  sessionStorage.setItem(WHATSAPP_KEY, numero)
}

export function getWhatsAppRenovacao(): string | null {
  return sessionStorage.getItem(WHATSAPP_KEY)
}

export function buildRenovacaoUrl(numero: string, empresaNome?: string): string {
  const conta = empresaNome ? ` da conta ${empresaNome}` : ''
  const texto = `Olá! Quero renovar a assinatura${conta} no sistema de agendamento.`
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
}
