import { apiClient, ApiError } from '@/services/api/client'
import type { LoginCredentials } from '@/types/auth'
import type {
  AssinaturaPrevia,
  Conta,
  ContaCriada,
  ContaDetalhe,
  ContasResponse,
  CriarContaData,
  EditarContaData,
  GestaoSessao,
  PlanoAssinatura,
  RenovarContaData,
  SenhaTemporaria,
  SituacaoAssinatura,
} from '@/types/assinatura'
import type { PaginationParams } from '@/types/pagination'
import { buildPaginationQuery } from '@/utils/pagination'

// Separada da sessão das empresas e descartada ao fechar a aba.
const SESSAO_KEY = 'agenda_gestao_sessao'

let onSessaoExpirada: (() => void) | null = null

export function setSessaoExpiradaHandler(handler: (() => void) | null) {
  onSessaoExpirada = handler
}

function getSessao(): GestaoSessao | null {
  try {
    const json = sessionStorage.getItem(SESSAO_KEY)
    return json ? (JSON.parse(json) as GestaoSessao) : null
  } catch {
    return null
  }
}

function clearSessao(): void {
  sessionStorage.removeItem(SESSAO_KEY)
}

async function gestaoRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  try {
    return await apiClient<T>(`/admin/contas${endpoint}`, {
      ...options,
      token: getSessao()?.token ?? null,
      ignoreSessionHandlers: true,
    })
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      clearSessao()
      onSessaoExpirada?.()
    }
    throw error
  }
}

function enviar<T>(method: 'POST' | 'PUT', endpoint: string, body?: unknown): Promise<T> {
  return gestaoRequest<T>(endpoint, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

export const gestaoService = {
  getSessao,
  clearSessao,

  async login(credentials: LoginCredentials): Promise<GestaoSessao> {
    const sessao = await apiClient<GestaoSessao>('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      token: null,
      ignoreSessionHandlers: true,
    })
    sessionStorage.setItem(SESSAO_KEY, JSON.stringify(sessao))
    return sessao
  },

  list(
    params: PaginationParams & { search?: string; situacao?: SituacaoAssinatura | null },
  ): Promise<ContasResponse> {
    const { search, situacao, ...paginacao } = params
    return gestaoRequest(buildPaginationQuery(paginacao, { search, situacao }))
  },

  getDetalhe(empresaId: string): Promise<ContaDetalhe> {
    return gestaoRequest(`/${empresaId}`)
  },

  getPrevia(
    plano: PlanoAssinatura,
    dataPagamento: string,
    empresaId?: string,
  ): Promise<AssinaturaPrevia> {
    const query = new URLSearchParams({ plano, dataPagamento })
    if (empresaId) query.set('empresaId', empresaId)
    return gestaoRequest(`/previa?${query}`)
  },

  create(data: CriarContaData): Promise<ContaCriada> {
    return enviar('POST', '', data)
  },

  update(empresaId: string, data: EditarContaData): Promise<Conta> {
    return enviar('PUT', `/${empresaId}`, data)
  },

  renovar(empresaId: string, data: RenovarContaData): Promise<Conta> {
    return enviar('POST', `/${empresaId}/renovar`, data)
  },

  desativar(empresaId: string): Promise<Conta> {
    return enviar('POST', `/${empresaId}/desativar`)
  },

  redefinirSenha(empresaId: string, usuarioId: string): Promise<SenhaTemporaria> {
    return enviar('POST', `/${empresaId}/usuarios/${usuarioId}/redefinir-senha`)
  },
}
