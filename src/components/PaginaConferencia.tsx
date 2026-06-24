import { useEffect, useMemo, useState } from 'react'
import { listarEtiquetas, atualizarMarcacao, type Etiqueta } from '../services/api'

type FiltroTri = 'todos' | 'sim' | 'nao'

// check clicavel das marcacoes
function CheckMarcacao({ marcado, onToggle }: { marcado: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={[
        'w-6 h-6 rounded-md border flex items-center justify-center cursor-pointer transition mx-auto',
        marcado ? 'bg-marca border-marca text-white' : 'bg-white border-slate-300 hover:border-marca',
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

// filtro de 3 estados (Todos / Sim / Nao)
function SegFiltro({
  label,
  valor,
  onChange,
}: {
  label: string
  valor: FiltroTri
  onChange: (v: FiltroTri) => void
}) {
  const opts: { v: FiltroTri; t: string }[] = [
    { v: 'todos', t: 'Todos' },
    { v: 'sim', t: 'Sim' },
    { v: 'nao', t: 'Não' },
  ]
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs font-medium text-slate-500">{label}</span>
      <div className="flex rounded-md border border-slate-300 overflow-hidden">
        {opts.map((o) => (
          <button
            key={o.v}
            onClick={() => onChange(o.v)}
            className={[
              'px-2.5 h-7 text-xs cursor-pointer transition',
              valor === o.v ? 'bg-marca text-white' : 'bg-white text-slate-600 hover:bg-slate-50',
            ].join(' ')}
          >
            {o.t}
          </button>
        ))}
      </div>
    </div>
  )
}

function formatarQtd(v: string) {
  return Number(v).toString()
}

export function PaginaConferencia() {
  const [etiquetas, setEtiquetas] = useState<Etiqueta[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  // filtros
  const [busca, setBusca] = useState('')
  const [fDivergencia, setFDivergencia] = useState<FiltroTri>('todos')
  const [fWmsErp, setFWmsErp] = useState<FiltroTri>('todos')
  const [fInventario, setFInventario] = useState<FiltroTri>('todos')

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

  async function toggle(cod: number, campo: 'etiqueta_wms_erp' | 'inventario', valorAtual: boolean) {
    const novo = !valorAtual
    setEtiquetas((prev) => prev.map((e) => (e.cod_etiqueta === cod ? { ...e, [campo]: novo } : e)))
    try {
      await atualizarMarcacao(cod, { [campo]: novo })
    } catch {
      setEtiquetas((prev) =>
        prev.map((e) => (e.cod_etiqueta === cod ? { ...e, [campo]: valorAtual } : e)),
      )
      setErro('Não foi possível salvar a marcação. Tente novamente.')
    }
  }

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase()
    const bate = (v: boolean, f: FiltroTri) => f === 'todos' || v === (f === 'sim')
    return etiquetas.filter((e) => {
      if (q) {
        const alvo = `${e.cod_produto} ${e.cod_barras} ${e.produto?.descricao ?? ''} ${
          e.produto?.referencia_fabricante ?? ''
        } ${e.endereco?.endereco_completo ?? ''} ${e.cod_endereco}`.toLowerCase()
        if (!alvo.includes(q)) return false
      }
      return (
        bate(e.flg_divergencia, fDivergencia) &&
        bate(e.etiqueta_wms_erp, fWmsErp) &&
        bate(e.inventario, fInventario)
      )
    })
  }, [etiquetas, busca, fDivergencia, fWmsErp, fInventario])

  async function exportarExcel() {
    // carrega o xlsx sob demanda (mantem o bundle inicial leve)
    const XLSX = await import('xlsx')
    const dados = filtradas.map((e) => ({
      cod_etiqueta: e.cod_etiqueta,
      cod_produto: e.cod_produto,
      descricao: e.produto?.descricao ?? '',
      referencia: e.produto?.referencia_fabricante ?? '',
      cod_barras: e.cod_barras,
      endereco: e.endereco?.endereco_completo ?? String(e.cod_endereco),
      cod_endereco: e.cod_endereco,
      qtd_inventario: Number(e.qtd_inventario),
      divergencia: e.flg_divergencia ? 'SIM' : '',
      etiqueta_wms_erp: e.etiqueta_wms_erp ? 'ok' : '',
      inventario: e.inventario ? 'ok' : '',
    }))
    const ws = XLSX.utils.json_to_sheet(dados)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Conferencia')
    const hoje = new Date().toISOString().slice(0, 10)
    XLSX.writeFile(wb, `conferencia-inventario-${hoje}.xlsx`)
  }

  const cols = 'grid-cols-[52px_1fr_140px_104px_60px_92px_80px_80px]'

  return (
    <div className="h-full flex flex-col">
      {/* header fixo */}
      <header className="h-14 flex-shrink-0 border-b border-slate-200 bg-white flex items-center justify-between px-6">
        <h1 className="text-base font-semibold text-slate-900">Conferência</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-400">
            {!loading && `${filtradas.length} de ${etiquetas.length}`}
          </span>
          <button
            onClick={exportarExcel}
            disabled={loading || filtradas.length === 0}
            className="h-9 px-3.5 rounded-md bg-marca text-white text-sm font-medium cursor-pointer hover:bg-marca-dark disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Exportar Excel
          </button>
        </div>
      </header>

      {/* barra de filtros fixa */}
      <div className="flex-shrink-0 border-b border-slate-200 bg-white px-6 py-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar produto, código de barras, endereço…"
            className="w-full h-9 pl-9 pr-3 rounded-md border border-slate-300 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20 transition"
          />
        </div>
        <SegFiltro label="Divergência" valor={fDivergencia} onChange={setFDivergencia} />
        <SegFiltro label="WMS/ERP" valor={fWmsErp} onChange={setFWmsErp} />
        <SegFiltro label="Inventário" valor={fInventario} onChange={setFInventario} />
      </div>

      {/* tabela com scroll e cabecalho fixo */}
      <div className="flex-1 overflow-auto">
        {erro && (
          <p className="text-sm text-red-600 bg-red-50 border-b border-red-200 px-6 py-2">{erro}</p>
        )}

        {/* cabecalho fixo */}
        <div
          className={`grid ${cols} gap-3 px-6 h-10 items-center bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase tracking-wide sticky top-0 z-10`}
        >
          <span>Cód</span>
          <span>Produto</span>
          <span>Cód. Barras</span>
          <span>Endereço</span>
          <span className="text-right">Qtd</span>
          <span className="text-center">Divergência</span>
          <span className="text-center">WMS/ERP</span>
          <span className="text-center">Inventário</span>
        </div>

        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-slate-400">Carregando…</div>
        ) : filtradas.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            Nenhuma etiqueta encontrada
          </div>
        ) : (
          filtradas.map((e) => (
            <div
              key={e.cod_etiqueta}
              className={`grid ${cols} gap-3 px-6 min-h-[48px] py-2 items-center border-b border-slate-100 text-sm hover:bg-slate-50 transition`}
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
              <span className="font-mono text-xs text-slate-600 truncate">{e.cod_barras}</span>
              <span className="font-mono text-xs text-slate-600">
                {e.endereco?.endereco_completo ?? e.cod_endereco}
              </span>
              <span className="text-right font-mono tabular-nums text-slate-900">
                {formatarQtd(e.qtd_inventario)}
              </span>
              <span className="text-center">
                {e.flg_divergencia ? (
                  <span className="inline-flex items-center text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded px-1.5 py-0.5">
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
  )
}
