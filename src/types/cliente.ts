export type TipoCliente = 'particular' | 'convenio'

export interface Cliente {
  id: string
  empresaId: string
  nome: string
  telefone: string
  dataNascimento?: string
  observacoes: string
  tipoCliente?: TipoCliente | null
}

export type ClienteFormData = Omit<Cliente, 'id' | 'empresaId'>

export type CreateClienteData = ClienteFormData
export type UpdateClienteData = ClienteFormData

export interface Aniversariante {
  id: string
  empresaId: string
  nome: string
  telefone: string
  dataNascimento: string
  tipoCliente?: TipoCliente | null
}
