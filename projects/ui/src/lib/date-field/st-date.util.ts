/** Digits a date reduces to: `ддммгггг`, with a time `ддммггггччмм`. */
const dateDigits = (withTime: boolean): number => (withTime ? 12 : 8);

/**
 * Keeps the digits of `text` and lays them out as `дд.мм.гггг` (`дд.мм.гггг чч:мм` with time).
 * A separator appears only together with the digit that follows it, so Backspace never gets stuck on it.
 */
export const maskDateText = (text: string, withTime: boolean): string => {
  const digits = text.replace(/\D/g, '').slice(0, dateDigits(withTime));
  let masked = '';
  for (let index = 0; index < digits.length; index++) {
    if (index === 2 || index === 4) {
      masked += '.';
    } else if (index === 8) {
      masked += ' ';
    } else if (index === 10) {
      masked += ':';
    }
    masked += digits[index];
  }
  return masked;
};

/** Drops the last typed digit and re-formats (Backspace across segment separators). */
export const backspaceDateText = (text: string, withTime: boolean): string => {
  const digits = text.replace(/\D/g, '');
  return digits.length === 0 ? '' : maskDateText(digits.slice(0, -1), withTime);
};

const dateEditTemplate = (withTime: boolean): readonly string[] =>
  withTime
    ? ['_', '_', '.', '_', '_', '.', '_', '_', '_', '_', ' ', '_', '_', ':', '_', '_']
    : ['_', '_', '.', '_', '_', '.', '_', '_', '_', '_'];

/** Fills `дд.мм.гггг[ чч:мм]` with `_` where digits are still missing (visible edit mask). */
export const expandDateEditMask = (text: string, withTime: boolean): string => {
  const digits = text.replace(/\D/g, '').slice(0, dateDigits(withTime));
  const template = dateEditTemplate(withTime);
  let digitIndex = 0;
  return template
    .map((part) => {
      let char = part;
      if (part === '_' && digitIndex < digits.length) {
        char = digits[digitIndex++];
      }
      return char;
    })
    .join('');
};

export interface DateFieldHintPart {
  text: string;
  filled: boolean;
}

/** Splits an expanded edit mask into styled runs (digits vs placeholders and separators). */
export const splitDateFieldHintParts = (expanded: string): readonly DateFieldHintPart[] => {
  const parts: DateFieldHintPart[] = [];
  let index = 0;
  while (index < expanded.length) {
    const char = expanded[index];
    if (char === '_') {
      let run = '';
      while (index < expanded.length && expanded[index] === '_') {
        run += '_';
        index++;
      }
      parts.push({ text: run, filled: false });
    } else if (/\d/.test(char)) {
      let run = '';
      while (index < expanded.length && /\d/.test(expanded[index])) {
        run += expanded[index];
        index++;
      }
      parts.push({ text: run, filled: true });
    } else {
      let run = '';
      while (index < expanded.length && expanded[index] !== '_' && !/\d/.test(expanded[index])) {
        run += expanded[index];
        index++;
      }
      parts.push({ text: run, filled: false });
    }
  }
  return parts;
};

/** Index for the caret in an expanded edit mask: first `_`, or end when the mask is complete. */
export const dateFieldEditCaretIndex = (expanded: string): number => {
  const placeholder = expanded.indexOf('_');
  return placeholder === -1 ? expanded.length : placeholder;
};

/** Caret index for a range edit mask: active side is the first incomplete date segment. */
export const dateRangeFieldEditCaretIndex = (masked: string, withTime: boolean): number => {
  let index: number;
  if (masked.includes(DATE_RANGE_SEPARATOR)) {
    const parts = masked.split(DATE_RANGE_SEPARATOR);
    const leftRaw = parts[0]?.trim() ?? '';
    const rightRaw = parts[1]?.trim() ?? '';
    const leftMasked = maskDateText(leftRaw, withTime);
    const rightMasked = rightRaw === '' ? '' : maskDateText(rightRaw, withTime);
    const leftExpanded = expandDateEditMask(leftMasked, withTime);
    const perSide = dateDigits(withTime);

    if (leftRaw.replace(/\D/g, '').length < perSide) {
      index = dateFieldEditCaretIndex(leftExpanded);
    } else {
      const offset = leftExpanded.length + DATE_RANGE_SEPARATOR.length;
      const rightExpanded = expandDateEditMask(rightMasked, withTime);
      index = offset + dateFieldEditCaretIndex(rightExpanded);
    }
  } else {
    index = dateFieldEditCaretIndex(expandDateEditMask(maskDateText(masked, withTime), withTime));
  }
  return index;
};

export interface FocusDateFieldEditCaretOptions {
  masked?: string;
  withTime?: boolean;
}

export const focusDateFieldEditCaret = (
  input: HTMLInputElement,
  expanded: string,
  options?: FocusDateFieldEditCaretOptions
): void => {
  const index =
    options?.masked !== undefined && expanded.includes(DATE_RANGE_SEPARATOR)
      ? dateRangeFieldEditCaretIndex(options.masked, options.withTime ?? false)
      : dateFieldEditCaretIndex(expanded);
  input.setSelectionRange(index, index);
};

const pad = (value: number, length = 2): string => String(value).padStart(length, '0');

interface ParsedDateTextGroups {
  day: string;
  month: string;
  year: string;
  hours?: string;
  minutes?: string;
}

export const formatDateText = (date: Date, withTime: boolean): string => {
  const day = `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${pad(date.getFullYear(), 4)}`;
  return withTime ? `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
};

/** The date in local time for a complete and existing `дд.мм.гггг[ чч:мм]`, otherwise `null`. */
export const parseDateText = (text: string, withTime: boolean): Date | null => {
  const match =
    /^(?<day>\d{2})\.(?<month>\d{2})\.(?<year>\d{4})(?: (?<hours>\d{2}):(?<minutes>\d{2}))?$/.exec(
      text
    );
  let result: Date | null = null;
  const groups = match?.groups as ParsedDateTextGroups | undefined;
  if (match && groups && (groups.hours !== undefined) === withTime) {
    const day = Number(groups.day);
    const month = Number(groups.month);
    const year = Number(groups.year);
    const hours = Number(groups.hours ?? 0);
    const minutes = Number(groups.minutes ?? 0);
    const date = new Date(year, month - 1, day, hours, minutes);
    // `Date` rolls 31.02 over to March and maps years below 100 to 19xx: such input is not a date.
    const exists =
      date.getFullYear() === year
      && date.getMonth() === month - 1
      && date.getDate() === day
      && hours < 24
      && minutes < 60;
    result = exists ? date : null;
  }
  return result;
};

/** The 42 days (6 weeks, Monday first) shown for the month `month` (0-based) of `year`. */
export const monthGrid = (year: number, month: number): Date[] => {
  const weekdayOfFirst = (new Date(year, month, 1).getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, index) => new Date(year, month, 1 - weekdayOfFirst + index));
};

export const isSameDay = (first: Date, second: Date): boolean =>
  first.getFullYear() === second.getFullYear()
  && first.getMonth() === second.getMonth()
  && first.getDate() === second.getDate();

/** Separator between start and end in the range mask (`дд.мм.гггг — дд.мм.гггг`). */
export const DATE_RANGE_SEPARATOR = ' — ';

const joinDateRangeMasked = (left: string, right: string): string => {
  let joined: string;
  if (left === '' && right === '') {
    joined = '';
  } else if (left === '') {
    joined = `${DATE_RANGE_SEPARATOR}${right}`;
  } else if (right === '') {
    joined = `${left}${DATE_RANGE_SEPARATOR}`;
  } else {
    joined = `${left}${DATE_RANGE_SEPARATOR}${right}`;
  }
  return joined;
};

/** Visible edit mask for a range: `дд.мм.гггг — дд.мм.гггг` with `_` for missing digits on each side. */
export const expandDateRangeEditMask = (text: string, withTime: boolean): string => {
  const parts = text.split(DATE_RANGE_SEPARATOR);
  const left = expandDateEditMask(parts[0]?.trim() ?? '', withTime);
  const right = expandDateEditMask(parts[1]?.trim() ?? '', withTime);
  return `${left}${DATE_RANGE_SEPARATOR}${right}`;
};

export const maskDateRangeText = (text: string, withTime: boolean): string => {
  let masked: string;
  if (text.includes(DATE_RANGE_SEPARATOR)) {
    const parts = text.split(DATE_RANGE_SEPARATOR);
    const left = maskDateText(parts[0]?.trim() ?? '', withTime);
    const rightPart = parts[1]?.trim() ?? '';
    const right = rightPart === '' ? '' : maskDateText(rightPart, withTime);
    masked = joinDateRangeMasked(left, right);
  } else {
    const perSide = dateDigits(withTime);
    const digits = text.replace(/\D/g, '').slice(0, perSide * 2);
    const leftDigits = digits.slice(0, perSide);
    const rightDigits = digits.slice(perSide);
    const left = maskDateText(leftDigits, withTime);
    if (rightDigits.length === 0) {
      masked = digits.length > perSide ? `${left}${DATE_RANGE_SEPARATOR}` : left;
    } else {
      const right = maskDateText(rightDigits, withTime);
      masked = `${left}${DATE_RANGE_SEPARATOR}${right}`;
    }
  }
  return masked;
};

/** Drops the last typed digit in a range mask (respects the separator when present). */
export const backspaceDateRangeText = (text: string, withTime: boolean): string => {
  let result: string;
  if (text.includes(DATE_RANGE_SEPARATOR)) {
    const parts = text.split(DATE_RANGE_SEPARATOR);
    const leftRaw = parts[0]?.trim() ?? '';
    const rightRaw = parts[1]?.trim() ?? '';
    const leftMasked = maskDateText(leftRaw, withTime);
    const caret = dateRangeFieldEditCaretIndex(text, withTime);
    const leftExpanded = expandDateEditMask(leftMasked, withTime);
    const leftLen = leftExpanded.length;

    const backspaceLeft = (): string => {
      const nextLeft = backspaceDateText(leftRaw, withTime);
      const right = rightRaw === '' ? '' : maskDateText(rightRaw, withTime);
      return joinDateRangeMasked(nextLeft, right);
    };

    const backspaceRight = (): string => {
      let next: string;
      if (rightRaw.replace(/\D/g, '').length === 0) {
        next = backspaceLeft();
      } else {
        const nextRight = backspaceDateText(rightRaw, withTime);
        next = joinDateRangeMasked(leftMasked, nextRight);
      }
      return next;
    };

    result = caret <= leftLen ? backspaceLeft() : backspaceRight();
  } else {
    const digits = text.replace(/\D/g, '');
    result = digits.length === 0 ? '' : maskDateRangeText(digits.slice(0, -1), withTime);
  }
  return result;
};

export interface ParsedDateRangeSides {
  from: Date | null;
  to: Date | null;
}

/** Parses a range string; either side may be absent. Returns null only when nothing valid was parsed. */
export const parseDateRangeText = (text: string, withTime: boolean): ParsedDateRangeSides | null => {
  const trimmed = text.trim();
  let parsed: ParsedDateRangeSides | null;
  if (trimmed === '') {
    parsed = { from: null, to: null };
  } else {
    const parts = trimmed.split(/\s*[—–-]\s*/);
    const left = parts[0]?.trim() ?? '';
    const right = parts[1]?.trim() ?? '';
    const from = left === '' ? null : parseDateText(left, withTime);
    const to = right === '' ? null : parseDateText(right, withTime);
    if (left !== '' && from === null) {
      parsed = null;
    } else if (right !== '' && to === null) {
      parsed = null;
    } else if (from === null && to === null) {
      parsed = null;
    } else {
      parsed = normalizeDateRangeSides({ from, to });
    }
  }
  return parsed;
};

export const formatDateRangeEditText = (range: ParsedDateRangeSides, withTime: boolean): string => {
  const left = range.from ? formatDateText(range.from, withTime) : '';
  const right = range.to ? formatDateText(range.to, withTime) : '';
  let formatted: string;
  if (left === '' && right === '') {
    formatted = '';
  } else if (right === '') {
    formatted = left;
  } else if (left === '') {
    formatted = `${DATE_RANGE_SEPARATOR}${right}`;
  } else {
    formatted = `${left}${DATE_RANGE_SEPARATOR}${right}`;
  }
  return formatted;
};

export const normalizeDateRangeSides = (range: ParsedDateRangeSides): ParsedDateRangeSides => {
  const { from, to } = range;
  const normalized =
    from !== null && to !== null && from.getTime() > to.getTime() ? { from: to, to: from } : range;
  return normalized;
};

export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const isDayBefore = (left: Date, right: Date): boolean =>
  startOfDay(left).getTime() < startOfDay(right).getTime();

export const isDayAfter = (left: Date, right: Date): boolean =>
  startOfDay(left).getTime() > startOfDay(right).getTime();

export const isDayInRange = (day: Date, from: Date, to: Date): boolean => {
  const time = startOfDay(day).getTime();
  return time >= startOfDay(from).getTime() && time <= startOfDay(to).getTime();
};

/** In-range band between caps; open «От» / «До» when only one bound is set (start/end use separate attrs). */
export const isDayInsideRangeHighlight = (
  day: Date,
  from: Date | null,
  to: Date | null
): boolean =>
  (from !== null
    && to !== null
    && isDayInRange(day, from, to)
    && !isSameDay(day, from)
    && !isSameDay(day, to))
  || (from !== null && to === null && isDayAfter(day, from))
  || (from === null && to !== null && isDayBefore(day, to));
