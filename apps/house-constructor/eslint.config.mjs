import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import eslintConfigPrettier from 'eslint-config-prettier'
import globals from 'globals'
import perfectionist from 'eslint-plugin-perfectionist'
import boundaries from 'eslint-plugin-boundaries'
import jsxA11y from 'eslint-plugin-jsx-a11y'

export default tseslint.config(
  // Что НЕ линтуем: сборка, зависимости и конфиг ESLint.
  // vite.config.ts линтуется prettier'ом, но не ESLint (не входит в tsconfig.app.json).
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'eslint.config.mjs',
      '**/vite.config.ts',
    ],
  },

  // Базовые + type-aware TypeScript-правила (React 19 + Vite + FSD).
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        // Type-aware линтинг: сам найдёт tsconfig.app.json / tsconfig.node.json.
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'react-refresh': reactRefresh,
      perfectionist,
    },
    rules: {
      // Fast Refresh: не мешать экспорт компонентов с константами.
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],

      // ===== Строгость типов =====

      // `any` — предупреждение (не блокирует сборку).
      '@typescript-eslint/no-explicit-any': 'warn',

      // Неиспользуемые переменные/аргументы — ошибка; префикс `_` разрешён.
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      // Типы импортировать/экспортировать через `import type` / `export type`.
      '@typescript-eslint/consistent-type-imports': 'warn',
      '@typescript-eslint/consistent-type-exports': 'warn',

      // Лишние проверки на заведомо истинные/ложные условия.
      '@typescript-eslint/no-unnecessary-condition': 'warn',

      // `!` (non-null assertion) — предупреждение.
      '@typescript-eslint/no-non-null-assertion': 'warn',

      // Промис в синхронном колбэке (частый кейс в React) — предупреждение.
      '@typescript-eslint/no-misused-promises': 'warn',

      // ===== Смягчённые type-aware правила (шумные на существующем коде) =====
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',

      // ===== Сортировка импортов (автоправка через --fix) =====
      'perfectionist/sort-imports': [
        'warn',
        { type: 'natural', internalPattern: ['^@/'] },
      ],
      'perfectionist/sort-named-imports': 'warn',
      'perfectionist/sort-named-exports': 'warn',
    },
  },

  // React Hooks (React 19): rules-of-hooks, exhaustive-deps и compiler-правила.
  // compiler-правила понижены до warning — код писался без React Compiler.
  {
    files: ['**/*.{ts,tsx}'],
    ...reactHooks.configs.flat['recommended-latest'],
    rules: {
      'react-hooks/static-components': 'warn',
      'react-hooks/use-memo': 'warn',
      'react-hooks/void-use-memo': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/globals': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/error-boundaries': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/set-state-in-render': 'warn',
      'react-hooks/config': 'warn',
      'react-hooks/gating': 'warn',
    },
  },

  // FSD-границы слоёв (Feature-Sliced Design):
  // app → pages → widgets → features → entities → shared (строго сверху вниз).
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      // Резолвим алиас `@/*` → `./src/*`, чтобы boundaries видел реальный слой.
      'import/resolver': {
        alias: {
          map: [['@', './src']],
          extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
        },
      },
      'boundaries/root-path': import.meta.dirname,
      'boundaries/include': ['src/**/*'],
      // Точки входа (bootstrap) не подчиняются FSD-слоям.
      'boundaries/ignore': ['src/main.tsx', 'src/remote.tsx'],
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app', partialMatch: false },
        { type: 'pages', pattern: 'src/pages', partialMatch: false },
        { type: 'widgets', pattern: 'src/widgets', partialMatch: false },
        { type: 'features', pattern: 'src/features', partialMatch: false },
        { type: 'entities', pattern: 'src/entities', partialMatch: false },
        { type: 'shared', pattern: 'src/shared', partialMatch: false },
      ],
    },
    rules: {
      ...boundaries.configs.recommended.rules,
      'boundaries/dependencies': [
        'error',
        {
          default: 'allow',
          policies: [
            // Примечание: слой `app` намеренно НЕ ограничен — `app/hooks` и `app/store`
            // (типизированные Redux-хуки и тип стора) — это app-wide инфраструктура,
            // которую используют widgets/features (см. README «Как устроено состояние»).
            // Остальные слои подчиняются строгому правилу «сверху вниз».
            {
              from: {
                element: {
                  types: ['widgets', 'features', 'entities', 'shared'],
                },
              },
              disallow: { to: { element: { type: 'pages' } } },
            },
            {
              from: { element: { types: ['features', 'entities', 'shared'] } },
              disallow: { to: { element: { type: 'widgets' } } },
            },
            {
              from: { element: { types: ['entities', 'shared'] } },
              disallow: { to: { element: { type: 'features' } } },
            },
            {
              from: { element: { type: 'shared' } },
              disallow: { to: { element: { type: 'entities' } } },
            },
          ],
        },
      ],
    },
  },

  // Доступность (a11y).
  jsxA11y.flatConfigs.recommended,

  // Гасим конфликты ESLint/Prettier. Обязательно последним.
  eslintConfigPrettier,
)
