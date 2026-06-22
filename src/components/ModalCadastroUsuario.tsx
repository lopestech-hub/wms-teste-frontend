import { useState } from 'react'
import { criarUsuario, type Usuario } from '../services/api'

interface Props {
  onClose: () => void
  onCreated: (usuario: Usuario) => void
}

export function ModalCadastroUsuario({ onClose, onCreated }: Props) {
  const [nome, setNome] = useState('')
  const [loginUser, setLoginUser] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErro(null)
    try {
      const novo = await criarUsuario(nome.trim(), loginUser.trim(), senha)
      onCreated(novo)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao cadastrar usuário')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 bg-slate-900/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-sm"
        onClick={(e) => e.stopPropagation()}
      >
        {/* header do modal */}
        <div className="flex items-center justify-between px-6 h-14 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">Novo usuário</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer transition"
            aria-label="Fechar"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nome</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              autoFocus
              className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20 transition"
              placeholder="Nome completo"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Login</label>
            <input
              type="text"
              value={loginUser}
              onChange={(e) => setLoginUser(e.target.value)}
              required
              autoComplete="off"
              className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20 transition"
              placeholder="login de acesso"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              className="w-full h-10 px-3 rounded-md border border-slate-300 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20 transition"
              placeholder="senha de acesso"
            />
          </div>

          {erro && <p className="text-sm text-red-600">{erro}</p>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-md border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-4 rounded-md bg-marca text-white text-sm font-medium cursor-pointer hover:bg-marca-dark disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 min-w-[100px]"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                'Cadastrar'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
