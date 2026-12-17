# Design

Site de engenheiro de software: **limpo, flat e moderno**, com **glassmorfismo leve**,
**poucas cores** (neutros + um único destaque) e uma evocação de "editor de código".
Os tokens vivem em `src/app/styles/theme.css`; os primitivos em `src/shared/ui`.

## Princípios

1. **Neutros primeiro.** Fundo quase preto, texto claro, superfícies em tons de cinza.
2. **Um destaque só** (`--brand`, lima `#a3e635`), usado com parcimônia: ação principal,
   foco, marcadores. Nada de gradientes coloridos novos.
3. **Vidro leve, não pesado.** Translucidez e blur pequenos só onde ajudam a separar camadas.
4. **Editor como evocação.** Mono em rótulos, números de seção, "abas". Nunca um IDE literal.
5. **Movimento discreto.** Transições curtas em hover/press/foco; respeita `prefers-reduced-motion`.
6. **Contraste AA** em todos os pares de texto (ver abaixo).

## Tokens

Cores (tema escuro = padrão). Utilitários Tailwind entre parênteses.

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` (`bg-bg`) | `#09090b` | fundo da página |
| `--surface` (`bg-surface`) | `#111113` | cards/painéis opacos |
| `--surface-hover` (`bg-surface-hover`) | `#1b1b1f` | hover de superfícies |
| `--surface-glass` (`bg-glass`) | `rgb(255 255 255 / 4%)` | vidro leve |
| `--border` (`border-border`) | `rgb(255 255 255 / 10%)` | bordas finas |
| `--border-strong` (`border-border-strong`) | `rgb(255 255 255 / 20%)` | bordas de destaque/outline |
| `--text` (`text-fg`) | `#f4f4f5` | texto principal |
| `--text-muted` (`text-fg-muted`) | `#a1a1aa` | texto secundário |
| `--brand` (`bg-brand`) | `#a3e635` | **destaque** (preenchimento, foco) |
| `--brand-contrast` (`text-brand-contrast`) | `#0b0f05` | texto sobre `--brand` |
| `--brand-ink` (`text-brand-ink`) | `#a3e635` | destaque usado como texto/ícone |

Outros tokens: raios (`--radius` 10 px; `rounded-sm/md/lg/xl` derivam dele), sombras
(`shadow-soft`, `shadow-lift`), espaçamento de seção (`py-section` = 5 rem), fontes
(`font-sans` = system-ui, `font-mono` = `ui-monospace, SFMono-Regular, Menlo...`; sem pacote de fonte),
motion (`--duration-fast/base/slow` = 120/180/280 ms, `--ease-out-soft`).
O `transition` do Tailwind já usa 180 ms e o easing suave.

### Trocar a cor de destaque
Edite **só** o bloco "Destaque" em `theme.css`: `--brand`, `--brand-contrast` (texto sobre ele)
e `--brand-ink` (a cor quando usada como texto). Depois confira o contraste (`brand-contrast`/`brand` ≥ 4.5:1;
`brand-ink`/`bg` ≥ 4.5:1).

### Tema claro
Os tokens do tema claro já existem em `[data-theme="light"]` (ainda **sem toggle**). No claro o lima
puro não serve como texto, por isso `--brand-ink` vira `#4d7c0f` e o anel de foco usa `--brand-ink`.

### Contraste (WCAG AA) — pares testados
| Par | Razão |
| --- | --- |
| `text` / `bg` | 18,1:1 |
| `text` / `surface` | 17,2:1 |
| `text-muted` / `bg` | 7,8:1 |
| `text-muted` / `surface` | 7,4:1 |
| `text-muted` / `surface-hover` | 6,7:1 |
| `text-muted` / vidro sobre `bg` | 7,2:1 |
| `brand-contrast` / `brand` (botão) | 12,8:1 |
| `brand-ink` / `bg` (escuro) | 13,2:1 |
| `brand` (anel de foco) / `bg` — não-texto, mín. 3:1 | 13,2:1 |
| branco / `destructive` (`#dc2626`, botão) | 4,8:1 |
| claro: `text` / `bg` · `text-muted` / `bg` | 17,0:1 · 7,4:1 |
| claro: `brand-ink` / `bg` · anel de foco / `bg` | 4,8:1 · 4,8:1 |

## Vidro (`glass`)
`glass` = fundo translúcido (`--surface-glass`) + `backdrop-blur` de 8 px + borda de 1 px (`--border`).
Use em painéis que flutuam sobre o fundo (cards, nav, sheets). O `Card` já usa `bg-glass` + blur leve.
Evite vidro sobre vidro e blur acima de 8–12 px.

## Rótulos "de editor"
Rótulos curtos (badges, kickers, números de seção) usam `font-mono` (ou o utilitário `label-mono`:
mono, 12 px, caixa-alta, tracking aberto). O `Badge` já é mono. Texto corrido continua sans.

## Motion
- Hover/press/foco: 120–180 ms, `--ease-out-soft`; só `color`, `background`, `border`, `shadow`, `transform`, `opacity`.
- Press: `active:translate-y-px` + leve escurecimento. Foco: `focus-visible:ring-2` no `--ring` (lima).
- Nada de animação em loop nos primitivos. `prefers-reduced-motion: reduce` zera durações (regra global em `theme.css`).

## Primitivos (`@/shared/ui`)
- **Button:** `default` (lima, texto escuro), `secondary` (vidro), `outline`, `ghost`, `link`, `destructive`.
- **Badge:** mono; `default` (lima translúcido), `secondary`, `outline`, `destructive`.
- **Card:** vidro leve + borda fina + sombra suave.
- Não há `Input`/`Textarea` em `shared/ui` ainda (o formulário de contato usa elementos nativos): entram quando o
  formulário for migrado.

## Próximas PRs (ideias, ainda não implementadas)
O conceito "editor como evocação":
- **Hero:** saudação como "linha de código"/comentário, cargo em mono, CTA principal em lima.
- **Navegação como abas:** itens do menu como abas de arquivo (`home.tsx`, `about.md`…), aba ativa com borda inferior lima.
- **Número de linha nas seções:** margem com `01`, `02`… em mono, discreta, escondida no mobile.
- **Paleta de comandos `Ctrl+K`:** busca/atalhos para navegar seções e trocar idioma/tema.
- **Tema claro** com toggle, usando os tokens já preparados.
