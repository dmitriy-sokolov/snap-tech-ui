# Changelog

## [1.0.0] — unreleased

### Изменено

- `StPaginator`: при переданном `total` — навигация как в Prizm (первая/последняя, соседние номера, многоточие); без `total` — только предыдущая/следующая и `hasNext`; опциональные ключи i18n `kit.paginator.first`, `kit.paginator.last`, `kit.paginator.rangeUnknownTotal`.
- `StBreadcrumb`: `id`, `label`, `navigable?` вместо `click`; `StBreadcrumbs` — output `itemClick` с id пункта.

### Добавлено

- Примитивы UI:
  - кнопка;
  - поле;
  - loader;
  - popover;
  - panel;
  - splitter;
  - toast.
- `StPanel`: слоты шапки `stPanelHeaderLeading` / `stPanelHeaderActions` (`StPanelHeaderLeading`, `StPanelHeaderActions`).
- `StButton`: `appearanceType` (`fill` | `ghost`), `iconOnly`; size `s` — 36px текст / 32px icon (`--spacing-st-button-s-*`).
- `StTable`, `StTableNumeric` — стили нативной таблицы; `StTree`, `StTreeNode` — дерево на `@angular/cdk/tree` (единый источник `loadChildren(parent | null)`, ленивая загрузка по раскрытию).
- Поля ввода на Signal Forms и общая рамка `StFieldShell`: `StTextField` (`type="decimal"`, `suffix`), `StTextarea`, `StCheckbox`, `StToggle`, `StSelect`, `StMultiselect`, `StAutocomplete` (на `st-listbox` и `StDropdown`), `StPaginator`, `StInfoHint`; утилиты `fieldMessage` и `createFieldState`. Peer-зависимость `@angular/forms`.
- `StDateField` — дата и дата со временем (`withTime`): ввод с маской и календарь с выбором месяца и года.
- `st-kit-icon` — собственные глифы контролов (очистить, шеврон, info/предупреждение); `ui` не зависит от `@snap-tech/icons`.
- Строки новых компонентов — в scope `kit` (`kit.textField`, `kit.listbox`, `kit.infoHint`, `kit.paginator`).
- `StDecimalInput` (`input[stDecimal]`) — ввод десятичных чисел без float.
- `StTooltip` (`[stTooltip]`), `StBreadcrumbs` (пункт без `navigable` — текст, не кнопка), слот шапки `stPanelHeaderMain`, `StTabs` (переключатель вкладок, панели — в родителе).
- Выбор в `StTree` (`[(selectedKey)]`): клик и Enter выбирают, повтор снимает; стрелка вправо раскрывает узел, влево сворачивает; скрытый узел остаётся выбранным. Полоска у видимого предка, если выбор внутри свёрнутой ветки (родитель из `loadChildren`).
- Токены `--st-row-hover`, `--st-row-selected`, `--st-row-accent` для таблицы и дерева.
- Стили `.st-checkbox` / `.st-toggle` и `.st-listbox` (`theme/checkbox.css`, `theme/listbox.css`).
- Тема и дизайн-токены в `src/theme/`.
