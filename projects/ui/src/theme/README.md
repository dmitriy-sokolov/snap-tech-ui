# Theme tokens

Значения палитры и семантические переменные взяты из **Prizm UI theme v3** ([zyfra/Prizm](https://github.com/zyfra/Prizm), MIT) — файлы `libs/theme/src/styles/theme/palette.less`, `dark.less`, `default.less`.

В проект **не** подключается npm-пакет `@prizm-ui/theme`; при обновлении токенов сверяйтесь с [prizm.site/guidelines/colors](https://prizm.site/guidelines/colors) и исходниками на GitHub.

## Файлы

| Файл | Содержимое |
|------|------------|
| `prizm-palette-primitives.css` | все `-light` / `-dark` ступени (gray, blue, green, yellow, orange, red) |
| `prizm-palette-active.css` | активная палитра: `:root` / `data-st-theme="dark"` (по умолчанию) и `light` |
| `prizm-semantics.css` | функциональные токены (текст, фон, кнопки, статусы, формы, таблицы) |
| `kit-tokens.css` | метрики kit на `:root` (spacing rem, тени, outline) |
| `theme.css` | импорты + `@theme` Tailwind (цвета, метрики kit) |
| `panel.css` | `st-panel` |
| `splitter.css` | `st-splitter`, gutter |
| [functional-tokens.md](./functional-tokens.md) | функциональные переменные kit: назначение и значения по умолчанию |
| `popover.css` | панели `[popover].st-popover` (без `z-index`) |
| `loader.css` | blocking `[popover].st-loader-popover` для `[stLoader]` |
| `dialog.css` | `dialog.st-dialog` — модальный диалог (`showModal`, top layer, без `z-index`) |
| `skeleton.css` | `.st-skeleton` — заглушка загрузки (пульсация, `prefers-reduced-motion`) |
| `toast.css` | `[popover].st-toast-popover` (toast host через `provideStToast`) |

## Стили kit

- Не использовать **`z-index`** и **`!important`**; всплывающие подсказки — Popover API + top layer.
- **Единицы:** spacing/layout в **rem** с полом в px; hairline — **`--border-width-st`**; радиусы/тени/outline — [functional-tokens.md](./functional-tokens.md) и `kit-tokens.css`.

## Тема в приложении

```html
<html data-st-theme="dark">
```

Светлая: `data-st-theme="light"`.
