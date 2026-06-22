# Design System — WMS Inventário (painel web)

> Estabelecido em 2026-06-22 (Aria). Painel administrativo do WMS. Aplicar em todas as telas web novas.

## Direção

**Precision & Clarity** — painel admin limpo, information-forward, sem excesso de chrome. Light mode.

## Foundation

- **Base / fundo app:** slate-100 (`#f1f5f9`)
- **Superfícies (cards, header, sidebar):** branco (`#ffffff`)
- **Hierarquia de texto:** slate-900 (`#0f172a`) → slate-600 → slate-400
- **Depth:** borders-only (`border-slate-200`). Sem sombras (exceto `shadow-sm` sutil em modal).

## Accent

- **Marca (azul):** `#1565C0` (= `marca` no Tailwind). Hover: `#0D47A1` (`marca-dark`). Tint: `#E3F2FD` (`marca-light`).
- Mesmo azul do app mobile Flutter — consistência entre plataformas.
- Cor só com significado: ação primária, item de nav ativo, foco. Status = verde/emerald (ativo) e slate (inativo).

## Tipografia

- **Fonte:** Inter (Google Fonts), fallback system-ui.
- Títulos: 600 (`font-semibold`). Body: 400-500. Labels de form: 500 (`font-medium`).
- Escala: 12px (xs), 13-14px (sm, base), 16px (base+). Números/cód em `font-mono tabular-nums`.

## Grid e espaçamento

- 4px grid. Padding de card: 24px (`p-6`). Gaps internos: 8-16px.
- Radius: **8px** (`rounded-lg`) em cards/modais; **6px** (`rounded-md`) em inputs/botões.

## Padrões de componente

### Input
- Altura 40px (`h-10`), `px-3`, `rounded-md`, `border-slate-300`.
- Foco: `focus:border-marca focus:ring-2 focus:ring-marca/20`.
- Label acima: `text-sm font-medium text-slate-700 mb-1.5`.

### Botão primário
- Altura 40px (form) / 36px (`h-9`, ações de header), `rounded-md`, `bg-marca text-white`, hover `bg-marca-dark`.
- `cursor-pointer` sempre. Estado loading: spinner branco + `disabled:opacity-60`.
- Padrão obrigatório: loading + captura de erro em toda ação assíncrona.

### Botão secundário
- `border border-slate-300 text-slate-700 hover:bg-slate-50`, mesma altura/radius.

### Card / superfície
- `bg-white border border-slate-200 rounded-lg`. Sem sombra.

### Tabela (lista)
- Grid CSS com colunas fixas (não `<table>`). Cabeçalho: `bg-slate-50`, `text-xs uppercase tracking-wide text-slate-500`, altura 40px.
- Linhas: altura 48px (`h-12`), `border-b border-slate-100`, `hover:bg-slate-50`. Cód em mono. Monochrome (cor só em status).
- Status: dot + label (emerald = ativo, slate = inativo).

### Modal
- Overlay `bg-slate-900/40`, centralizado. Card `max-w-md`, header com título + X (fechar). Fecha no clique do overlay (stopPropagation no card).

### Sidebar (AppLayout)
- Largura 224px (`w-56`), `bg-white border-r border-slate-200` (mesmo fundo, separação por borda — padrão Linear/Vercel).
- Topo: marca (logo 28px + nome). Meio: nav. Rodapé: usuário + Sair.
- Item ativo: `bg-marca/10 text-marca font-medium` + ícone na cor marca. Inativo: `text-slate-600 hover:bg-slate-100`.

## Ícones

- SVG inline (stroke, `strokeWidth` 1.8-2). Lucide-style. Ícone clarifica, não decora.

## Pendências de craft

- Sidebar ainda não é responsiva (drawer mobile) — é painel desktop. Se precisar mobile, aplicar o padrão drawer da Aria.
