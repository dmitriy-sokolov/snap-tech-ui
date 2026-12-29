# @snap-tech/ui

[Changelog](./CHANGELOG.md)

Компонентная база snap-tech для Angular: примитивы, поля ввода на Signal Forms, директивы, тема и токены.

Peer dependencies: `@angular/core`, `@angular/common`, `@angular/forms`, `@angular/cdk`, `@snap-tech/i18n`, `rxjs`.

## Зачем нужен пакет

- **Общий слой UI** — Tailwind v4, семантические токены (палитра Prizm v3 в CSS), Angular 22 (zoneless, signals).
- **Примитивы** (кнопка, loader, popover, toast, panel, splitter) с едиными соглашениями: префикс `st-`, Popover API вместо `z-index`.
- **Разделение слоёв** — `@snap-tech/ui` — примитивы kit; **`@snap-tech/components`** — составные виджеты (`StDataTable`), без реэкспорта `ui`.

## Соглашения

- Префикс **`st-`**, в шаблонах **kebab-case** (`st-button`, `st-loader-spinner`).
- Кнопка — директива на нативном элементе: `<button st-button>`, не отдельный тег (сохраняются `type`, формы, a11y).
- **`appearance`:** `primary` (по умолчанию), `secondary`, `success`, `warning`, `danger` — набор как в Prizm.
- **`appearanceType`:** `fill` (по умолчанию), `outline` (контур цвета appearance) или `ghost` (toolbar, icon button). **`iconOnly`** — квадрат под `st-icon` внутри.
- **Size `s`:** 24px (Prizm `s`). **Size `xm`:** 36px (Prizm `xm`, кнопки в шапке `st-panel`). **Size `m`:** 32px (Prizm `m`, по умолчанию).

## Тема и переводы в приложении

В `styles.css` приложения:

```css
@import 'tailwindcss';
@import '@snap-tech/ui/theme.css';
@source '../node_modules/@snap-tech/ui/fesm2022';
```

На `<html>` задайте `data-st-theme="dark"` или `data-st-theme="light"`.

Для переводов scope `kit` добавьте в `assets` вашего `angular.json`:

```json
{
  "glob": "**/*",
  "input": "node_modules/@snap-tech/ui/i18n",
  "output": "/assets/i18n"
}
```

и зарегистрируйте `provideStKitI18n()` в `ApplicationConfig`.

## Быстрый старт

```ts
import { StButton, StLoader } from '@snap-tech/ui';
```

```html
<button st-button type="button">Сохранить</button>

<section [stLoader]="saving">
  <!-- контент блокируется на время saving -->
</section>
```

**Toasts:** `provideStToast()` и `StToastService` — в этом пакете; регистрируйте в `ApplicationConfig` приложения.

**Popover:** `StPopover`, `StPopoverTrigger` — всплывающие панели через Popover API (без `z-index` в стилях kit).

## `StPanel` (`st-panel`)

Контентная панель с рамкой: опциональная шапка и тело с проекцией. Стили — `theme/panel.css`, минимальная высота шапки — `--st-panel-header-height`.

### Inputs

| Input | Тип | Описание |
| --- | --- | --- |
| `title` | `string \| null` | Заголовок в шапке |
| `subtitle` | `string \| null` | Подзаголовок под title |
| `flush` | `boolean` | `true` — у тела нет padding (таблицы, вложенная разметка) |

Шапка ренерится, если заданы `title` / `subtitle` или спроецирован leading / actions.

### Слоты шапки

Проекция через атрибуты на **дочерних** узлах внутри `<st-panel>`. В компоненте фичи импортируйте директивы-маркеры из `@snap-tech/ui`.

| Атрибут | Директива | Назначение |
| --- | --- | --- |
| `stPanelHeaderLeading` | `StPanelHeaderLeading` | Слева (например «назад»); вертикальный разделитель с отступом от верха/низа шапки (как [Prizm panel](https://prizm.site/components/panel)) |
| `stPanelHeaderActions` | `StPanelHeaderActions` | Справа (кнопки действий) |

Встроенной кнопки «назад» и зависимости от иконок в kit **нет** — только слот leading.

```ts
import {
  StPanel,
  StPanelHeaderActions,
  StPanelHeaderLeading,
} from '@snap-tech/ui';
```

```html
<st-panel title="Портфель" subtitle="Описание">
  <a stPanelHeaderLeading routerLink="/portfolios">К списку</a>
  <ng-container stPanelHeaderActions>
    <button st-button appearance="secondary" size="xm" type="button">Обновить</button>
  </ng-container>

  <p>Содержимое панели</p>
</st-panel>
```

Тело — обычный `ng-content` (всё, что не попало в слоты шапки).

**Корневая панель экрана** (рядом со splitter): класс `st-panel--dock-start` — на всю высоту/ширину outlet; рамка панели по периметру как у обычного `st-panel`. У `<main>` в shell нет своего `border-left` — левую границу рисует панель. Тело прокручивается; route-host — flex-колонка `flex-1 min-h-0`.

Вложенные панели: `st-panel--body-stack` на корне (колонка в body). Последняя вложенная панель тянется до низа, скролл в её body. Панели без `st-panel--grow` в стеке не сжимаются по высоте — отдают место `st-panel--grow` или последнему ребёнку. `st-panel--grow` — явно тянется и сжимается, если расти должна не последняя. `st-panel--aggregate` — фон body `--st-background-fill-secondary` (контейнер для вложенных панелей или карточек); задаётся явно на `st-panel`.

## Что здесь, а что в других пакетах

| Область | Пакет |
| --- | --- |
| Тема, примитивы, поля ввода (`StTextField`, `StSelect`, …), списки, popover | `@snap-tech/ui` |
| Составные виджеты (`StDataTable`, …) | `@snap-tech/components` |
| Иконки приложения (`st-icon`) | `@snap-tech/icons` — контролы `ui` используют собственные глифы и от него не зависят |
