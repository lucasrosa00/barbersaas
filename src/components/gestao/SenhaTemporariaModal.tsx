import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FormActions } from '@/components/ui/FormActions'
import { Modal } from '@/components/ui/Modal'
import type { SenhaTemporaria } from '@/types/assinatura'

interface SenhaTemporariaModalProps {
  acesso: SenhaTemporaria
  onClose: () => void
}

export function SenhaTemporariaModal({ acesso, onClose }: SenhaTemporariaModalProps) {
  const [copiado, setCopiado] = useState(false)

  async function handleCopiar() {
    try {
      await navigator.clipboard.writeText(
        `E-mail: ${acesso.email}\nSenha: ${acesso.senhaTemporaria}`,
      )
      setCopiado(true)
    } catch {
      // Sem permissão para copiar, os dados continuam visíveis para seleção manual.
      setCopiado(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Dados de acesso">
      <p className="text-sm text-neutral-600">
        Copie e envie para a cliente. Por segurança, esta senha não será mostrada de novo.
      </p>

      <dl className="mt-4 space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm">
        <div>
          <dt className="text-neutral-500">E-mail</dt>
          <dd className="break-all font-medium text-neutral-900">{acesso.email}</dd>
        </div>
        <div>
          <dt className="text-neutral-500">Senha</dt>
          <dd className="select-all font-mono text-base font-semibold text-neutral-900">
            {acesso.senhaTemporaria}
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        <FormActions>
          <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
            Fechar
          </Button>
          <Button onClick={handleCopiar} className="w-full sm:w-auto">
            {copiado ? (
              <Check className="h-4 w-4" aria-hidden />
            ) : (
              <Copy className="h-4 w-4" aria-hidden />
            )}
            {copiado ? 'Copiado' : 'Copiar acesso'}
          </Button>
        </FormActions>
      </div>
    </Modal>
  )
}
