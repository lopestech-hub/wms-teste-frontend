import { useState } from 'react'
import { login, setToken, type Usuario } from '../services/api'

interface Props {
  onLogin: (usuario: Usuario) => void
}

export function LoginScreen({ onLogin }: Props) {
  const [loginUser, setLoginUser] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErro(null)
    try {
      const res = await login(loginUser.trim(), senha)
      setToken(res.token)
      onLogin(res.usuario)
    } catch {
      setErro('Usuário ou senha inválidos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-full flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* marca */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-marca flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold text-slate-900">WMS Inventário</h1>
          <p className="text-sm text-slate-500">Painel administrativo</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Login</label>
            <input
              type="text"
              value={loginUser}
              onChange={(e) => setLoginUser(e.target.value)}
              autoFocus
              className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20 transition"
              placeholder="seu login"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20 transition"
              placeholder="••••••"
            />
          </div>

          {erro && <p className="text-sm text-red-600">{erro}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-md bg-marca text-white text-sm font-medium cursor-pointer hover:bg-marca-dark disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              'Entrar'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
