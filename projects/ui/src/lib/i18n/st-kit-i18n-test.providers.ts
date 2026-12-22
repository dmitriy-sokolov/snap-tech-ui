import { provideZonelessChangeDetection } from '@angular/core';
import { provideStI18n, provideStI18nScope } from '@snap-tech/i18n';
import { of } from 'rxjs';

import {
  ST_KIT_I18N_DEFAULT_LANG,
  ST_KIT_I18N_SCOPE,
  ST_KIT_I18N_SUPPORTED_LANGS,
} from './provide-st-kit-i18n';

/** Shell + kit scope for Vitest (no HTTP). */
export const stKitI18nTestProviders = [
  provideZonelessChangeDetection(),
  provideStI18n({
    defaultLang: ST_KIT_I18N_DEFAULT_LANG,
    supportedLangs: [...ST_KIT_I18N_SUPPORTED_LANGS],
  }),
  provideStI18nScope({
    id: ST_KIT_I18N_SCOPE,
    defaultLang: ST_KIT_I18N_DEFAULT_LANG,
    supportedLangs: [...ST_KIT_I18N_SUPPORTED_LANGS],
    loader: () =>
      of({
        kit: {
          toast: {
            region: 'Уведомления',
            dismiss: 'Закрыть',
            errorTitle: 'Ошибка',
          },
          loader: { label: 'Загрузка…' },
          dialog: { confirm: 'Подтвердить', cancel: 'Отмена' },
          tree: { expand: 'Развернуть', collapse: 'Свернуть' },
          splitter: { resizeHandle: 'Изменить размер' },
          textField: { clear: 'Очистить', invalidValue: 'Некорректное значение' },
          listbox: { empty: 'Ничего не найдено', loading: 'Загрузка…' },
          infoHint: { label: 'Подсказка' },
          dateField: {
            placeholder: 'Дата',
            open: 'Открыть календарь',
            previous: 'Назад',
            next: 'Вперёд',
            hours: 'Часы',
            minutes: 'Минуты',
          },
          dateRangeField: {
            open: 'Открыть календарь',
            placeholder: 'Период',
            fromOnly: 'От {{date}}',
            toOnly: 'До {{date}}',
            fromTo: 'От {{from}} до {{to}}',
            fromToggle: 'От',
            toToggle: 'До',
            boundariesLabel: 'Границы:',
          },
          paginator: {
            previous: 'Предыдущая страница',
            next: 'Следующая страница',
            first: 'Первая страница',
            last: 'Последняя страница',
            range: '{{from}}–{{to}} из {{total}}',
            rangeUnknownTotal: '{{from}}–{{to}}',
          },
          fileUpload: {
            dropzoneTitle: 'Загрузка файлов',
            dropzoneDescription: 'Выберите файл или перетащите его в эту область',
            select: 'Выбрать',
            selectLimitHint: 'Достигнут максимум количества загруженных файлов',
            remove: 'Удалить файл',
            retry: 'Повторить загрузку',
            sizeByte: 'Б',
            sizeKb: 'Кбайт',
            sizeMb: 'Мбайт',
            statusIdle: 'Ожидание загрузки',
            statusProgress: 'Загрузка',
            statusWarning: 'Ошибка',
            statusSuccess: 'Загружено',
          },
        },
      }),
  }),
];
