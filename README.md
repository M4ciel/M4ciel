# Caio Maciel · portfólio

Site pessoal de **Caio Maciel, Engenheiro de Software na John Deere** (desde junho de 2026), com mais de
8 anos de experiência entre dados e desenvolvimento fullstack.

**No ar:** https://m4ciel.github.io/M4ciel/

O visual evoca um editor de código (abas como nomes de arquivo, `git log` na experiência, um terminal de
debug fixo com logs reais), em português e inglês. Detalhes em [`docs/design.md`](docs/design.md).

## Stack
React 19, TypeScript, Vite 6, Tailwind CSS 4, TanStack Query, i18next, Radix UI e Playwright.
Publicação no GitHub Pages via GitHub Actions.

## Arquitetura
[Feature-Sliced Design](https://feature-sliced.design/): `app → pages → widgets → features → entities → shared`,
com fronteiras verificadas no lint. Ver [`docs/architecture.md`](docs/architecture.md).

## Como rodar
Requer Node 22.

```bash
npm ci
npm run dev        # servidor local
npm run lint       # ESLint + fronteiras entre camadas
npm run build      # tsc + build de produção
npm run e2e        # testes Playwright (antes: npx playwright install chromium)
npm run shots      # screenshots em .shots/<SHOTS_NAME>/
npm run shots:diff -- <base> <novo>   # compara dois conjuntos de prints
```

O formulário de contato usa `VITE_CONTACT_FORM_ENDPOINT` (ver `.env.example`). Sem ela, o site avisa que o
envio está indisponível e indica os atalhos.

## Fluxo de trabalho
Trunk-based: branches curtas a partir da `main`, pull request com CI (lint e build) e merge commit.
Cada merge na `main` publica o site.

## Contato
[E-mail](mailto:caiolmaciell@gmail.com) · [LinkedIn](https://www.linkedin.com/in/caio-maciel/) ·
[GitHub](https://github.com/M4ciel)
