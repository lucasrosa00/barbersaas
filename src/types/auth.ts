export type UserRole = 'owner' | 'admin' | 'profissional'

export interface Empresa {
  id: string
  nome: string
  logo: string
}

export interface Usuario {
  id: string
  nome: string
  email: string
  empresaId: string
  role: UserRole
  barbeiroId?: string | null
}

export interface AuthUser extends Usuario {
  empresa: Empresa
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  user: AuthUser
  token: string
}
