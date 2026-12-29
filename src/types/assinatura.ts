import type { MetodoPagamento } from '@/constants/metodoPagamento'
import type { TipoEmpresa } from '@/types/empresaConfig'
import type { PagedResult } from '@/types/pagination'

export type PlanoAssinatura = 'mensal' | 'semestral' | 'anual'

export type SituacaoAssinatura =
  | 'sem_vencimento'
  | 'em_dia'
  | 'vence_em_breve'
  | 'em_tolerancia'
  | 'bloqueada'
  | 'desativada'

export interface AssinaturaStatus {
  exibirAviso: boolean
  situacao: SituacaoAssinatura | null
  dataVencimento: string | null
  ultimoDiaDeAcesso: string | null
  whatsApp: string | null
}

export interface AdminPlataforma {
  id: string
  nome: string
  email: string
}

export interface GestaoSessao {
  admin: AdminPlataforma
  token: string
}

export interface Conta {
  empresaId: string
  nomeEmpresa: string
  tipoEmpresa: TipoEmpresa | null
  telefone: string
  endereco: string
  responsavelNome: string | null
  responsavelEmail: string | null
  plano: PlanoAssinatura | null
  dataPagamento: string | null
  dataVencimento: string | null
  ultimoDiaDeAcesso: string | null
  situacao: SituacaoAssinatura
  criadaEm: string
}

export interface ContasResumo {
  total: number
  emDia: number
  venceEmBreve: number
  emTolerancia: number
  bloqueadas: number
  desativadas: number
  semVencimento: number
}

export interface ContasResponse {
  contas: PagedResult<Conta>
  resumo: ContasResumo
  bloqueioAtivo: boolean
}

export interface ContaUsuario {
  id: string
  nome: string
  email: string
  role: 'owner' | 'admin' | 'profissional'
}

export interface AssinaturaPagamento {
  id: string
  plano: PlanoAssinatura
  valor: number
  dataPagamento: string
  dataVencimento: string
  metodoPagamento: MetodoPagamento
  observacao: string | null
}

export interface ContaDetalhe {
  conta: Conta
  usuarios: ContaUsuario[]
  pagamentos: AssinaturaPagamento[]
}

export interface AssinaturaPrevia {
  valorPadrao: number
  dataVencimento: string
}

export interface PagamentoFormData {
  plano: PlanoAssinatura
  valor: number
  dataPagamento: string
  metodoPagamento: MetodoPagamento
  observacao: string
}

export interface CriarContaData extends PagamentoFormData {
  nomeEmpresa: string
  tipoEmpresa: TipoEmpresa
  telefone: string
  endereco: string
  responsavelNome: string
  responsavelEmail: string
  criarProfissional: boolean
}

export interface EditarContaData {
  nomeEmpresa: string
  tipoEmpresa: TipoEmpresa | null
  telefone: string
  endereco: string
  responsavelNome: string | null
  responsavelEmail: string | null
  plano: PlanoAssinatura | null
  dataVencimento: string | null
}

export interface RenovarContaData extends PagamentoFormData {
  vencimentoPrevisto: string
}

export interface SenhaTemporaria {
  email: string
  senhaTemporaria: string
}

export interface ContaCriada {
  conta: Conta
  acesso: SenhaTemporaria
}
