# Arquitetura (Feature-Sliced Design)

O código de `src/` segue o [Feature-Sliced Design](https://feature-sliced.design/).
Este documento descreve o desenho alvo e o estado da migração.

## Camadas

Da mais alta para a mais baixa:

| Camada | Papel | Tem slices? |
| --- | --- | --- |
| `app` | Bootstrap: entrada (`main.tsx`), providers, estilos globais, composição da página | não (só segmentos) |
| `pages` | Telas/rotas completas (hoje há uma só: a home) | sim |
| `widgets` | Blocos grandes e autônomos de UI, p.ex. uma seção da home (hero, experience…) | sim |
| `features` | Interações com valor de negócio, p.ex. trocar idioma, enviar contato | sim |
| `entities` | Conceitos de domínio, p.ex. projeto (repo), tecnologia, experiência | sim |
| `shared` | Reutilizável e sem regra de negócio: UI kit, utilitários, config, cliente de API | não (só segmentos) |

**Slice** é uma pasta de domínio dentro da camada (`features/contact-form`).
**Segmento** é a divisão técnica dentro de um slice (ou de `app`/`shared`):

- `ui` — componentes
- `model` — estado, hooks, regras
- `api` — acesso a dados
- `lib` — funções auxiliares do slice
- `config` — constantes e configuração

## Regra de dependência

1. **Uma camada só importa de camadas abaixo dela**: `app → pages → widgets → features → entities → shared`.
2. **Slices da mesma camada não se importam** (uma feature não importa outra feature).
3. **Só pela API pública**: importe sempre o `index.ts` do slice (ou do segmento, em `shared`),
   nunca um arquivo interno (`@/features/x` ✔, `@/features/x/model/store` ✘).
4. `shared` não depende de nenhuma outra camada.

A regra é verificada pelo `npm run lint` (`eslint-plugin-boundaries`, configurado em
`eslint.config.js`). Violações quebram o lint.

## Aliases

Um por camada, definidos em `vite.config.ts`, `tsconfig.app.json` e `tsconfig.json`
(e espelhados no resolver do ESLint):

`@/app`, `@/pages`, `@/widgets`, `@/features`, `@/entities`, `@/shared`.

O alias `@` (= `src`) continua válido enquanto o código legado existir.

## Convenções de nomes

- Pastas e arquivos em `kebab-case`: `features/language-switch`, `ui/hero-section.tsx`.
- Componentes React em `PascalCase` dentro do arquivo; um componente principal por arquivo.
- Hooks `useAlgo`; arquivo do hook em `model/` com o mesmo nome em `kebab-case`.
- Cada slice/segmento expõe sua API pública em `index.ts`; o que não é exportado ali é privado.
- Estilos globais ficam em `app/styles`; estilos de um componente ficam junto dele (Tailwind).

## Estado atual da migração

Já migrados: o bootstrap (`app/`) e a camada `shared` (UI kit, utilitários e i18n).
Widgets: `navbar`, `hero`, `about`, `experience` e `debug-terminal` (ver `docs/design.md`). Feature: `language-switcher`. Entity: `experience`.
`pages` ainda está vazia (`.gitkeep`). Assets usados por um só slice moram dentro
dele (`widgets/hero/assets`).
`index.html` aponta para `src/app/main.tsx`.

```
src/
├─ app/
│  ├─ main.tsx          # entrada (index.html)
│  ├─ App.tsx           # composição da página
│  ├─ providers/        # QueryClient, I18nextProvider
│  └─ styles/index.css  # estilos globais (Tailwind)
├─ pages/
├─ entities/
│  ├─ experience/       # model/ (tipos, ordenação, leitura do i18n) — API: index.ts
│  └─ tech/             # model/ (lista e tipos) + assets/ (ícones) — API: index.ts
├─ widgets/
│  ├─ navbar/           # ui/ — API: index.ts
│  ├─ hero/             # ui/ + assets/ (foto e CVs) — API: index.ts
│  ├─ about/            # ui/ — API: index.ts
│  ├─ experience/       # ui/ — API: index.ts
│  ├─ data-journey/     # ui/ — API: index.ts
│  ├─ techs/            # ui/ — API: index.ts
│  └─ debug-terminal/   # terminal fixo do rodapé: ui/ + model/ — API: index.ts
├─ features/
│  └─ language-switcher/   # ui/ — API: index.ts
├─ shared/
│  ├─ ui/               # primitivos (button, badge, card, sheet...) — API: index.ts
│  ├─ lib/              # utilitários (cn) e debug-log (store dos logs) — API: index.ts
│  ├─ i18n/             # init do i18next + locales/{pt,en}/common.json — API: index.ts
│  └─ api/  config/     # vazios (.gitkeep)
└─ components/ hooks/ interfaces/ assets/   # legacy
```

`shared` aceita segmentos próprios além de `ui/model/api/lib/config` (aqui, `i18n`), e
seus segmentos podem se importar entre si, sempre pela API pública (`index.ts`).
Importe sempre do segmento: `import { Button } from "@/shared/ui"`.

### Código `legacy`

`components/`, `hooks/`, `interfaces/` e `assets/` ainda não foram migrados e formam, no
lint, o elemento temporário **`legacy`**. Ele pode importar de qualquer camada (exceto
`app`) e de si mesmo, mas `shared` não pode importar dele. Cada PR seguinte migra uma
seção (1º commit `refactor:` move para FSD sem mudança visual; 2º commit `style:`
redesign) e o `legacy` encolhe até ser removido da configuração do lint.

## Verificação visual

`npm run shots` gera prints determinísticos (relógio fixo, API do GitHub mockada por
`e2e/fixtures/github-repos.json`, animações CSS desligadas) em `.shots/<SHOTS_NAME>/`.
`npm run shots:diff -- <baseline> <novo>` compara dois conjuntos pixel a pixel
(`pixelmatch`) e grava imagens de diff em `.shots/diff/<novo>/`. Em refactors sem mudança
visual o esperado é 0,000% de diferença.
