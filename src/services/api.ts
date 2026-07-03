// URL da API: usa VITE_API_URL no build; fallback para a VPS atual.
// Usa || (nao ??) porque o Dockerfile pode setar a env como string vazia,
// e "" deve cair no fallback tambem.
const BASE_URL =
  import.meta.env.VITE_API_URL || 'https://wms-inventario-wms-backend.hp2snf.easypanel.host'

const TOKEN_KEY = 'wms_admin_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export interface Usuario {
  cod_usuario: number
  nome: string
  login: string
  flg_ativo?: boolean
  dat_criacao?: string
}

async function authHeaders() {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export async function listarUsuarios(): Promise<Usuario[]> {
  const res = await fetch(`${BASE_URL}/usuarios`, { headers: await authHeaders() })
  if (res.status === 401) throw new Error('Sessão expirada. Faça login novamente.')
  if (!res.ok) throw new Error('Erro ao listar usuários')
  return res.json()
}

export interface Etiqueta {
  cod_etiqueta: number
  cod_produto: string
  cod_barras: string
  cod_endereco: number
  qtd_inventario: string
  flg_divergencia: boolean
  etiqueta_wms_erp: boolean
  inventario: boolean
  dat_cadastro: string
  produto: { descricao: string | null; referencia_fabricante: string | null } | null
  endereco: { endereco_completo: string | null } | null
}

export async function listarEtiquetas(): Promise<Etiqueta[]> {
  const res = await fetch(`${BASE_URL}/etiquetas`, { headers: await authHeaders() })
  if (res.status === 401) throw new Error('Sessão expirada. Faça login novamente.')
  if (!res.ok) throw new Error('Erro ao listar etiquetas')
  return res.json()
}

export async function atualizarMarcacao(
  codEtiqueta: number,
  marcacao: { etiqueta_wms_erp?: boolean; inventario?: boolean },
): Promise<void> {
  const res = await fetch(`${BASE_URL}/etiquetas/${codEtiqueta}/marcacao`, {
    method: 'PATCH',
    headers: await authHeaders(),
    body: JSON.stringify(marcacao),
  })
  if (res.status === 401) throw new Error('Sessão expirada. Faça login novamente.')
  if (!res.ok) throw new Error('Erro ao atualizar marcação')
}

export async function atualizarMarcacaoEmLote(
  codEtiquetas: number[],
  marcacao: { etiqueta_wms_erp?: boolean; inventario?: boolean },
): Promise<void> {
  const res = await fetch(`${BASE_URL}/etiquetas/marcacao-lote`, {
    method: 'PATCH',
    headers: await authHeaders(),
    body: JSON.stringify({ cod_etiquetas: codEtiquetas, ...marcacao }),
  })
  if (res.status === 401) throw new Error('Sessão expirada. Faça login novamente.')
  if (!res.ok) throw new Error('Erro ao atualizar marcações em lote')
}

export async function login(loginUser: string, senha: string): Promise<{ token: string; usuario: Usuario }> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login: loginUser, senha }),
  })
  if (!res.ok) throw new Error('Usuário ou senha inválidos')
  return res.json()
}

export async function criarUsuario(nome: string, loginUser: string, senha: string): Promise<Usuario> {
  const token = getToken()
  const res = await fetch(`${BASE_URL}/auth/criar-usuario`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ nome, login: loginUser, senha }),
  })

  if (res.status === 401) throw new Error('Sessão expirada. Faça login novamente.')
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? 'Erro ao cadastrar usuário')
  }
  return res.json()
}
