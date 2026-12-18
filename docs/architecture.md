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

O alias `@` (= `src`) continua válido.

## Convenções de nomes

- Pastas e arquivos em `kebab-case`: `features/language-switch`, `ui/hero-section.tsx`.
- Componentes React em `PascalCase` dentro do arquivo; um componente principal por arquivo.
- Hooks `useAlgo`; arquivo do hook em `model/` com o mesmo nome em `kebab-case`.
- Cada slice/segmento expõe sua API pública em `index.ts`; o que não é exportado ali é privado.
- Estilos globais ficam em `app/styles`; estilos de um componente ficam junto dele (Tailwind).

## Estrutura atual

Migração concluída: todo o código de `src/` está em uma camada (não há mais código `legacy`).
`index.html` aponta para `src/app/main.tsx`.

```
src/
├─ app/         # main.tsx, App.tsx, providers/, styles/, assets/
├─ pages/
│  └─ home/     # composição das seções — API: index.ts
├─ widgets/     # navbar, hero, about, experience, data-journey, techs, projects, contact, footer, debug-terminal
├─ features/    # language-switcher, scroll-to-top
├─ entities/    # experience, tech, project
└─ shared/
   ├─ ui/       # primitivos (button, badge, card, sheet, line-numbers, section-heading, counter...)
   ├─ lib/      # utilitários (cn) e debug-log
   ├─ i18n/     # init do i18next + locales/{pt,en}/common.json
   └─ api/  config/   # vazios (.gitkeep)
```

`shared` aceita segmentos próprios além de `ui/model/api/lib/config` (aqui, `i18n`), e seus segmentos
podem se importar entre si, sempre pela API pública (`index.ts`). Assets usados por um só slice moram
dentro dele.

## Verificação visual

`npm run shots` gera prints determinísticos (relógio fixo, API do GitHub mockada por
`e2e/fixtures/github-repos.json`, animações CSS desligadas) em `.shots/<SHOTS_NAME>/`.
`npm run shots:diff -- <baseline> <novo>` compara dois conjuntos pixel a pixel
(`pixelmatch`) e grava imagens de diff em `.shots/diff/<novo>/`. Em refactors sem mudança
visual o esperado é 0,000% de diferença.
