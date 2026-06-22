import { useEffect, useState } from 'react'
import { listarUsuarios, type Usuario } from '../services/api'
import { ModalCadastroUsuario } from './ModalCadastroUsuario'

export function PaginaUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [modalAberto, setModalAberto] = useState(false)

  async function carregar() {
    setLoading(true)
    setErro(null)
    try {
      setUsuarios(await listarUsuarios())
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar usuários')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  function handleCreated(novo: Usuario) {
    // adiciona localmente (evita refetch da lista inteira)
    setUsuarios((prev) => [...prev, novo])
    setModalAberto(false)
  }

  return (
    <div className="h-full flex flex-col">
      {/* header da pagina */}
      <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-6">
        <div>
          <h1 className="text-base font-semibold text-slate-900">Usuários</h1>
        </div>
        <button
          onClick={() => setModalAberto(true)}
          className="h-9 px-3.5 rounded-md bg-marca text-white text-sm font-medium cursor-pointer hover:bg-marca-dark transition flex items-center gap-1.5"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Novo usuário
        </button>
      </header>

      {/* corpo */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-3xl mx-auto">
          {erro && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2 mb-4">
              {erro}
            </p>
          )}

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            {/* cabecalho da tabela */}
            <div className="grid grid-cols-[64px_1fr_1fr_88px] gap-3 px-4 h-10 items-center border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wide">
              <span>Cód</span>
              <span>Nome</span>
              <span>Login</span>
              <span>Status</span>
            </div>

            {loading ? (
              <div className="px-4 py-10 text-center text-sm text-slate-400">Carregando…</div>
            ) : usuarios.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-slate-400">
                Nenhum usuário cadastrado
              </div>
            ) : (
              usuarios.map((u) => (
                <div
                  key={u.cod_usuario}
                  className="grid grid-cols-[64px_1fr_1fr_88px] gap-3 px-4 h-12 items-center border-b border-slate-100 last:border-0 text-sm hover:bg-slate-50 transition"
                >
                  <span className="font-mono text-slate-400 tabular-nums">{u.cod_usuario}</span>
                  <span className="text-slate-900 font-medium truncate">{u.nome}</span>
                  <span className="text-slate-600 truncate">{u.login}</span>
                  <span>
                    {u.flg_ativo !== false ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                        Inativo
                      </span>
                    )}
                  </span>
                </div>
              ))
            )}
          </div>

          {!loading && usuarios.length > 0 && (
            <p className="text-xs text-slate-400 mt-3">
              {usuarios.length} usuário{usuarios.length > 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      {modalAberto && (
        <ModalCadastroUsuario onClose={() => setModalAberto(false)} onCreated={handleCreated} />
      )}
    </div>
  )
}
