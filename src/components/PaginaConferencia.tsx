import { useEffect, useState } from 'react'
import { listarEtiquetas, atualizarMarcacao, type Etiqueta } from '../services/api'

// celula de marcacao (check clicavel)
function CheckMarcacao({ marcado, onToggle }: { marcado: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={[
        'w-6 h-6 rounded-md border flex items-center justify-center cursor-pointer transition mx-auto',
        marcado
          ? 'bg-marca border-marca text-white'
          : 'bg-white border-slate-300 hover:border-marca',
      ].join(' ')}
      aria-label={marcado ? 'marcado' : 'em branco'}
    >
      {marcado && (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      )}
    </button>
  )
}

function formatarQtd(v: string) {
  const n = Number(v)
  return Number.isInteger(n) ? n.toString() : n.toString()
}

export function PaginaConferencia() {
  const [etiquetas, setEtiquetas] = useState<Etiqueta[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  async function carregar() {
    setLoading(true)
    setErro(null)
    try {
      setEtiquetas(await listarEtiquetas())
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar etiquetas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  // toggle com optimistic update (reverte se falhar)
  async function toggle(cod: number, campo: 'etiqueta_wms_erp' | 'inventario', valorAtual: boolean) {
    const novo = !valorAtual
    setEtiquetas((prev) =>
      prev.map((e) => (e.cod_etiqueta === cod ? { ...e, [campo]: novo } : e)),
    )
    try {
      await atualizarMarcacao(cod, { [campo]: novo })
    } catch {
      // reverte
      setEtiquetas((prev) =>
        prev.map((e) => (e.cod_etiqueta === cod ? { ...e, [campo]: valorAtual } : e)),
      )
      setErro('Não foi possível salvar a marcação. Tente novamente.')
    }
  }

  const cols = 'grid-cols-[56px_1fr_120px_72px_96px_96px_88px]'

  return (
    <div className="h-full flex flex-col">
      <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-6">
        <h1 className="text-base font-semibold text-slate-900">Conferência</h1>
        <span className="text-sm text-slate-400">
          {!loading && `${etiquetas.length} etiqueta${etiquetas.length !== 1 ? 's' : ''}`}
        </span>
      </header>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto">
          {erro && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2 mb-4">
              {erro}
            </p>
          )}

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            {/* cabecalho */}
            <div
              className={`grid ${cols} gap-3 px-4 h-10 items-center border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wide`}
            >
              <span>Cód</span>
              <span>Produto</span>
              <span>Endereço</span>
              <span className="text-right">Qtd</span>
              <span className="text-center">Divergência</span>
              <span className="text-center">WMS/ERP</span>
              <span className="text-center">Inventário</span>
            </div>

            {loading ? (
              <div className="px-4 py-10 text-center text-sm text-slate-400">Carregando…</div>
            ) : etiquetas.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-slate-400">
                Nenhuma etiqueta cadastrada
              </div>
            ) : (
              etiquetas.map((e) => (
                <div
                  key={e.cod_etiqueta}
                  className={`grid ${cols} gap-3 px-4 min-h-[48px] py-2 items-center border-b border-slate-100 last:border-0 text-sm hover:bg-slate-50 transition`}
                >
                  <span className="font-mono text-slate-400 tabular-nums">{e.cod_etiqueta}</span>
                  <span className="min-w-0">
                    <span className="block text-slate-900 truncate">
                      {e.produto?.descricao ?? e.cod_produto}
                    </span>
                    <span className="block text-xs text-slate-400 truncate">
                      Ref: {e.produto?.referencia_fabricante ?? '-'} · Cód: {e.cod_produto}
                    </span>
                  </span>
                  <span className="text-slate-600 font-mono text-xs">
                    {e.endereco?.endereco_completo ?? e.cod_endereco}
                  </span>
                  <span className="text-right font-mono tabular-nums text-slate-900">
                    {formatarQtd(e.qtd_inventario)}
                  </span>
                  <span className="text-center">
                    {e.flg_divergencia ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded px-1.5 py-0.5">
                        Divergência
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </span>
                  <span>
                    <CheckMarcacao
                      marcado={e.etiqueta_wms_erp}
                      onToggle={() => toggle(e.cod_etiqueta, 'etiqueta_wms_erp', e.etiqueta_wms_erp)}
                    />
                  </span>
                  <span>
                    <CheckMarcacao
                      marcado={e.inventario}
                      onToggle={() => toggle(e.cod_etiqueta, 'inventario', e.inventario)}
                    />
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
