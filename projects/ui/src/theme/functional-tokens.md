# Функциональные CSS-переменные (@snap-tech/ui)

Семантические токены Prizm (`--st-*` в `prizm-semantics.css`) задают палитру. Метрики kit (отступы, радиусы, тени) — в [`kit-tokens.css`](./kit-tokens.css) и дублируются в `@theme` в [`theme.css`](./theme.css) для Tailwind.

## Единицы (совместимость с Tailwind)

| Область | Единицы | Примечание |
|---------|---------|------------|
| Отступы, размеры layout, типографика | `rem` + **пол в px** | Шкала Tailwind: шаг `0.25rem`. Пример: `max(3rem, 48px)` для шапки panel. |
| Обводки (hairline) | `--border-width-st` (`1px`) | Как `border` в Tailwind; не масштабируются с root `font-size`. |
| Радиусы control/panel | `max(2px, 0.125rem)` | `--radius-st-control`, `--radius-st-panel`. |
| Pill (splitter handle) | `--radius-st-full` (`9999px`) | Как `rounded-full`. |
| Тени (offset/blur) | `rem` + пол в px | `--shadow-st-*`, Prizm `--st-shadow-mini-*` / `--st-shadow-big-*`. |
| Focus outline | `--outline-width-st` | `max(2px, 0.125rem)`; offset — `--outline-offset-st` (= hairline). |

## Обводка

| Переменная | По умолчанию | Назначение |
|------------|--------------|------------|
| `--border-width-st` | `1px` | Hairline в `theme/*.css`. |

## Радиусы

| Переменная | По умолчанию | Назначение |
|------------|--------------|------------|
| `--radius-st-control` | `max(2px, 0.125rem)` | Кнопки, поля, popover, toast. Tailwind: `rounded-st-control`. |
| `--radius-st-panel` | `max(2px, 0.125rem)` | `st-panel`. Tailwind: `rounded-st-panel`. |
| `--radius-st-full` | `9999px` | Pill-ручка splitter. |

## Spacing (kit)

| Переменная | По умолчанию | Назначение |
|------------|--------------|------------|
| `--spacing-st-panel-header-min` | `max(3rem, 48px)` | Мин. высота шапки `st-panel` (`h-12` @ 16px root). |
| `--spacing-st-button-s-height` | `max(1.5rem, 24px)` | `st-button` size `s` (Prizm `s`). |
| `--spacing-st-button-s-icon` | `max(1.5rem, 24px)` | `st-button` size `s` + `iconOnly` (компактные контролы в таблице/popover, 24×24). |
| `--spacing-st-button-xm-height` | `max(2.25rem, 36px)` | `st-button` size `xm` (текст и icon-only toolbar в шапке `st-panel`). |
| `--spacing-st-button-xm-icon` | `max(2.25rem, 36px)` | `st-button` size `xm` + `iconOnly` (`stPanelHeaderActions`, 36×36; с `st-icon` size `m`). |
| `--spacing-st-button-m-icon` | `max(2rem, 32px)` | `st-button` size `m` + `iconOnly`. |
| `--spacing-st-splitter-gutter` | `max(0.5rem, 8px)` | Ширина/высота gutter splitter. |

## Тени и focus

| Переменная | По умолчанию | Назначение |
|------------|--------------|------------|
| `--shadow-st-popover` | offset/blur rem + `--st-shadow-color` | `popover.css` |
| `--shadow-st-toast` | blur `max(8px, 0.5rem)` + `--st-shadow-color` | `toast.css` |
| `--outline-width-st` | `max(2px, 0.125rem)` | `:focus-visible` (toast dismiss, splitter handle). |
| `--outline-offset-st` | `var(--border-width-st)` | |
| `--st-row-hover` | `--st-table-fill-row-hover` | Фон строки таблицы/дерева при наведении |
| `--st-row-selected` | `--st-table-fill-row-active` | Фон выбранной строки |
| `--st-row-accent` | `--st-table-stroke-cell-active` | Акцентная полоса слева у выбранного узла дерева |
| `--st-row-accent-width` | `max(0.1875rem, 3px)` | Ширина акцентной полосы |

## Tailwind `@theme` → цвета (`--color-st-*`)

| Переменная | Источник (семантика) | Назначение |
|------------|----------------------|------------|
| `--color-st-text-primary` | `--st-text-icon-primary` | Основной текст |
| `--color-st-text-secondary` | `--st-text-icon-secondary` | Подписи, subtitle |
| `--color-st-text-tertiary` | `--st-text-icon-tertiary` | Приглушённый текст |
| `--color-st-text-reverse` | `--st-text-icon-reverse` | Текст на тёмном/инверсном фоне |
| `--color-st-text-on-solid` | `--st-text-icon-exception` | Текст на заливке primary/success кнопок |
| `--color-st-text-link` | `--st-text-icon-link` | Ссылки |
| `--color-st-bg-page` | `--st-background-fill-secondary` | Фон страницы |
| `--color-st-bg-primary` | `--st-background-fill-primary` | Основной фон блоков |
| `--color-st-bg-panel` | `--st-background-fill-panel` | Шапка `st-panel` |
| (тело `st-panel`) | `--st-background-fill-primary` | `.st-panel__body` |
| `--color-st-border` | `--st-background-stroke` | Рамки layout/panel |
| `--color-st-border-focus` | `--st-background-stroke-focus` | Focus ring, активный gutter |
| `--color-st-button-primary` | `--st-button-primary-solid-default` | Primary button |
| `--color-st-button-primary-hover` | hover | |
| `--color-st-button-primary-active` | active | |
| `--color-st-button-secondary` | secondary default | |
| `--color-st-button-secondary-hover` | | |
| `--color-st-button-secondary-active` | | |
| `--color-st-button-ghost-hover` | ghost hover | |
| `--color-st-button-disabled` | disable | |
| `--color-st-form-fill` | `--st-form-fill-default` | Поля ввода |
| `--color-st-form-stroke` | `--st-form-stroke-default` | Рамка полей |
| `--color-st-form-stroke-hover` | hover | |
| `--color-st-form-active` | active | |
| `--color-st-status-info` | status info primary | |
| `--color-st-status-info-bg` | status info secondary | |
| `--color-st-status-success` | | |
| `--color-st-status-success-bg` | | |
| `--color-st-status-attention` | | |
| `--color-st-status-attention-bg` | | |
| `--color-st-status-warning` | | |
| `--color-st-status-warning-bg` | | |
| `--color-st-status-alarm` | | |
| `--color-st-status-alarm-hover` | `--st-status-alarm-primary-hover` | Hover of the danger button |
| `--color-st-status-success-hover` | `--st-status-success-primary-hover` | Hover of the success button |
| `--color-st-status-warning-hover` | `--st-status-warning-primary-hover` | Hover of the warning button |
| `--color-st-status-alarm-bg` | | |

## Компонентные (в `theme/*.css`)

| Переменная | По умолчанию | Файл | Назначение |
|------------|--------------|------|------------|
| `--st-loader-scrim` | `rgb(15 17 21 / 0.45)` | `loader.css` | Затемнение `[stLoader]` |
| `--st-panel-header-height` | `var(--spacing-st-panel-header-min)` | `panel.css` | Мин. высота ряда `.st-panel__header-row`; переопределение на `.st-panel` |

Разметка шапки: `.st-panel__header-row`, `.st-panel__header-leading`, `.st-panel__header-main`, `.st-panel__header-actions` — см. [ui/README.md](../../README.md) (`StPanel`).
| `--st-splitter-gutter-size` | `var(--spacing-st-splitter-gutter)` | `splitter.css` | Gutter между pane |
| `--st-splitter-handle-thickness` | `max(2px, gutter × 0.5)` | `splitter.css` | Ползунок |
| `--st-splitter-handle-bg` | `--st-status-none-primary-default` | `splitter.css` | Покой |
| `--st-splitter-handle-bg-hover` | `--st-status-none-primary-hover` | `splitter.css` | Hover |
| `--st-splitter-handle-bg-active` | `--st-status-info-primary-default` | `splitter.css` | Drag |

Палитра и полный список `--st-*` — в `prizm-semantics.css` и [theme/README.md](./README.md).
