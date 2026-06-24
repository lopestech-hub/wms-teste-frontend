import { type ReactNode } from 'react'
import { type Usuario } from '../services/api'

export type Pagina = 'usuarios' | 'conferencia'

interface Props {
  admin: Usuario
  paginaAtiva: Pagina
  onNavegar: (p: Pagina) => void
  onLogout: () => void
  children: ReactNode
}

// item de navegacao da sidebar
function NavItem({
  ativo,
  label,
  icon,
  onClick,
}: {
  ativo: boolean
  label: string
  icon: ReactNode
  onClick: () => void
}) {
  return (
    <div
      onClick={onClick}
      className={[
        'flex items-center gap-2.5 px-3 h-9 rounded-md text-sm cursor-pointer transition',
        ativo
          ? 'bg-marca/10 text-marca font-medium'
          : 'text-slate-600 hover:bg-slate-100',
      ].join(' ')}
    >
      <span className={ativo ? 'text-marca' : 'text-slate-400'}>{icon}</span>
      {label}
    </div>
  )
}

export function AppLayout({ admin, paginaAtiva, onNavegar, onLogout, children }: Props) {
  return (
    <div className="h-screen flex overflow-hidden">
      {/* sidebar fixa (nao rola com o conteudo) */}
      <aside className="w-56 flex-shrink-0 border-r border-slate-200 bg-white flex flex-col h-screen">
        {/* marca */}
        <div className="h-14 flex items-center gap-2 px-4 border-b border-slate-200">
          <div className="w-7 h-7 rounded-md bg-marca flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-slate-900">WMS Inventário</span>
        </div>

        {/* navegacao */}
        <nav className="flex-1 p-2 space-y-1">
          <NavItem
            ativo={paginaAtiva === 'usuarios'}
            onClick={() => onNavegar('usuarios')}
            label="Usuários"
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            }
          />
          <NavItem
            ativo={paginaAtiva === 'conferencia'}
            onClick={() => onNavegar('conferencia')}
            label="Conferência"
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
        </nav>

        {/* rodape: usuario + sair */}
        <div className="p-2 border-t border-slate-200">
          <div className="px-3 py-2">
            <p className="text-sm font-medium text-slate-900 truncate">{admin.nome}</p>
            <p className="text-xs text-slate-400 truncate">{admin.login || 'administrador'}</p>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 h-9 rounded-md text-sm text-slate-600 hover:bg-slate-100 cursor-pointer transition"
          >
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            Sair
          </button>
        </div>
      </aside>

      {/* conteudo (rola internamente; a sidebar fica fixa) */}
      <main className="flex-1 min-w-0 overflow-hidden">{children}</main>
    </div>
  )
}
