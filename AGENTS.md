# Инструкции для агента

## Линтинг и форматирование

В репозитории настроены ESLint + Prettier для каждого пакета:

- `client/` — ESLint + Prettier (см. `client/eslint.config.mjs`).
- `server/` — ESLint + Prettier (см. `server/eslint.config.mjs`).
- `apps/house-constructor/` — ESLint + Prettier (см. `apps/house-constructor/eslint.config.mjs`, отдельный `.prettierrc.json`).

После любых правок кода **обязательно** прогоняй автоформатирование и линтер
в соответствующем пакете, чтобы не ломать сборку и git-хуки:

```bash
# в каталоге нужного пакета (client, server или apps/house-constructor)
npm run lint:fix   # ESLint с автоправкой
npm run format     # Prettier с перезаписью
```

Затем убедись, что линт проходит без ошибок и сборка собирается:

```bash
npm run lint
npm run build
```

### Примечание по `apps/house-constructor`

- В этом приложении используется **ESLint 9** (а не 10, как в `client`/`server`),
  потому что `eslint-plugin-jsx-a11y` и `eslint-plugin-import` ещё не обновили
  peer-диапазоны до ESLint 10. Не повышай `eslint` до 10, не убрав при этом
  `eslint-plugin-jsx-a11y`.
- Пакет `typescript` в этом приложении указывает на **TypeScript 6** через npm-алиас
  (`npm:@typescript/typescript6`), потому что `typescript-eslint` пока не поддерживает
  TypeScript 7 (Go-компилятор без программного API). Не меняй это обратно на `typescript@7`.
- Бинарь компилятора — `tsc6` (не `tsc`), см. скрипт `build`.
- Код использует алиас `@/*` → `src/*` и следует архитектуре **Feature-Sliced Design**
  (`app → pages → widgets → features → entities → shared`). ESLint-правило
  `boundaries/dependencies` запрещает импорты «снизу вверх» по слоям.
- Сборка включает линт: `build = lint && tsc -b && vite build`.

## Общие соглашения

- Не редактируй сгенерированный код: `**/api/generated.ts`, `**/generated/**`, `openapi.json`.
- Не трогай lock-файлы и `.env` (они исключены из форматирования).
