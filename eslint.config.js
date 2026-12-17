import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import boundaries from 'eslint-plugin-boundaries'
import tseslint from 'typescript-eslint'

// Fronteiras da arquitetura (Feature-Sliced Design). Ver docs/architecture.md.
//
// Elementos = pastas. `legacy` agrupa o código ainda não migrado para FSD e
// existe só durante a migração: ele sai da lista conforme as pastas forem
// movidas para as camadas.
const FSD_LAYERS = ['page', 'widget', 'feature', 'entity', 'shared']
const PUBLIC_API = 'index.{ts,tsx}' // só o index de cada slice/segmento é API pública

const publicApi = (...types) => ({
  element: { type: types, fileInternalPath: PUBLIC_API },
})

export default tseslint.config(
  { ignores: ['dist', '.shots', 'test-results', 'playwright-report', '_para_apagar'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      // Resolve os aliases `@/...` (= src/...) para o plugin classificar os imports.
      'import/resolver': {
        alias: {
          map: [['@', './src']],
          extensions: ['.ts', '.tsx', '.js', '.json', '.css', '.svg', '.png', '.webp', '.pdf'],
        },
      },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app', partialMatch: false },
        { type: 'page', pattern: 'src/pages/*', partialMatch: false, capture: ['slice'] },
        { type: 'widget', pattern: 'src/widgets/*', partialMatch: false, capture: ['slice'] },
        { type: 'feature', pattern: 'src/features/*', partialMatch: false, capture: ['slice'] },
        { type: 'entity', pattern: 'src/entities/*', partialMatch: false, capture: ['slice'] },
        { type: 'shared', pattern: 'src/shared/*', partialMatch: false, capture: ['segment'] },
        {
          type: 'legacy',
          pattern: ['src/components', 'src/hooks', 'src/interfaces', 'src/assets'],
          partialMatch: false,
        },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            // Dentro do mesmo slice/segmento tudo é permitido.
            { allow: { dependency: { relationship: { to: 'internal' } } } },

            // Regra de dependência: cada camada só importa das camadas abaixo
            // (app > pages > widgets > features > entities > shared), sempre
            // pela API pública (index) do slice/segmento. Não há permissão
            // entre slices da mesma camada, então eles são proibidos.
            {
              from: { element: { type: 'app' } },
              allow: { to: [publicApi(...FSD_LAYERS), { element: { type: 'legacy' } }] },
            },
            {
              from: { element: { type: 'page' } },
              allow: { to: publicApi('widget', 'feature', 'entity', 'shared') },
            },
            {
              from: { element: { type: 'widget' } },
              allow: { to: publicApi('feature', 'entity', 'shared') },
            },
            {
              from: { element: { type: 'feature' } },
              allow: { to: publicApi('entity', 'shared') },
            },
            {
              from: { element: { type: 'entity' } },
              allow: { to: publicApi('shared') },
            },
            // shared não depende de nenhuma outra camada; só os segmentos de
            // shared (ui, lib, i18n...) podem se importar, pela API pública.
            {
              from: { element: { type: 'shared' } },
              allow: { to: publicApi('shared') },
            },

            // Transitório: o código legado pode importar de tudo (menos de app)
            // até ser migrado, mas a API pública continua obrigatória.
            {
              from: { element: { type: 'legacy' } },
              allow: { to: [publicApi(...FSD_LAYERS), { element: { type: 'legacy' } }] },
            },
          ],
        },
      ],
    },
  },
)
