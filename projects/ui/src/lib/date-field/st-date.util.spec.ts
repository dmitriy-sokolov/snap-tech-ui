import {
  applyDateMaskInput,
  backspaceDateMask,
  backspaceDateRangeText,
  backspaceDateText,
  DATE_RANGE_SEPARATOR,
  dateFieldEditCaretIndex,
  dateMaskTemplate,
  dateRangeFieldEditCaretIndex,
  dateRangeMaskTemplate,
  deleteDateMask,
  expandDateEditMask,
  expandDateRangeEditMask,
  formatDateText,
  insertDateMaskDigits,
  isDayInsideRangeHighlight,
  isSameDay,
  maskDateRangeText,
  maskDateText,
  monthGrid,
  parseDateRangeText,
  parseDateText,
  splitDateFieldHintParts,
} from './st-date.util';

describe('date text', () => {
  it('lays digits out as a date, adding a separator only with the next digit', () => {
    expect(maskDateText('1', false)).toBe('1');
    expect(maskDateText('12', false)).toBe('12');
    expect(maskDateText('123', false)).toBe('12.3');
    expect(maskDateText('12.', false)).toBe('12');
    expect(maskDateText('19102026', false)).toBe('19.10.2026');
    expect(maskDateText('191020261234', false)).toBe('19.10.2026');
  });

  it('extends the layout with a time and strips pasted noise', () => {
    expect(maskDateText('19.10.2026 12:30', true)).toBe('19.10.2026 12:30');
    expect(maskDateText('19.10.2026 1', true)).toBe('19.10.2026 1');
    expect(maskDateText('abc19x10', true)).toBe('19.10');
  });

  it('removes the last digit on backspace across segment separators', () => {
    expect(backspaceDateText('19.10.2026 15', true)).toBe('19.10.2026 1');
    expect(backspaceDateText('19.10.2026 1', true)).toBe('19.10.2026');
    expect(backspaceDateText('19.10.2026', true)).toBe('19.10.202');
    expect(backspaceDateText('19.10.202', false)).toBe('19.10.20');
    expect(backspaceDateText('', false)).toBe('');
  });

  it('expands partial input into a visible edit mask', () => {
    expect(expandDateEditMask('', false)).toBe('__.__.____');
    expect(expandDateEditMask('19.10', false)).toBe('19.10.____');
    expect(expandDateEditMask('19.10.2026', false)).toBe('19.10.2026');
    expect(expandDateEditMask('19.10.2026 1', true)).toBe('19.10.2026 1_:__');
  });

  it('places the caret on the first placeholder or at the end when complete', () => {
    expect(dateFieldEditCaretIndex('__.__.____')).toBe(0);
    expect(dateFieldEditCaretIndex('12.__.____')).toBe(3);
    expect(dateFieldEditCaretIndex('19.10.2026')).toBe(10);
  });

  it('places the range caret on the active side', () => {
    expect(dateRangeFieldEditCaretIndex(' — 28.11.2026', false)).toBe(0);
    expect(dateRangeFieldEditCaretIndex('0 — 28.11.2026', false)).toBe(1);
    expect(dateRangeFieldEditCaretIndex('01.12.1984 — ', false)).toBe(13);
  });

  it('splits an expanded mask into styled runs', () => {
    expect(splitDateFieldHintParts('19.10.____')).toEqual([
      { text: '19', filled: true },
      { text: '.', filled: false },
      { text: '10', filled: true },
      { text: '.', filled: false },
      { text: '____', filled: false },
    ]);
  });

  it('formats a date with zero padding', () => {
    expect(formatDateText(new Date(2026, 0, 5, 7, 3), false)).toBe('05.01.2026');
    expect(formatDateText(new Date(2026, 0, 5, 7, 3), true)).toBe('05.01.2026 07:03');
  });

  it('parses a complete existing date', () => {
    expect(parseDateText('19.10.2026', false)).toEqual(new Date(2026, 9, 19));
    expect(parseDateText('19.10.2026 12:30', true)).toEqual(new Date(2026, 9, 19, 12, 30));
    expect(parseDateText('29.02.2024', false)).toEqual(new Date(2024, 1, 29));
  });

  it('rejects incomplete, non-existing or mismatching input', () => {
    expect(parseDateText('19.10.202', false)).toBeNull();
    expect(parseDateText('31.02.2026', false)).toBeNull();
    expect(parseDateText('29.02.2026', false)).toBeNull();
    expect(parseDateText('00.10.2026', false)).toBeNull();
    expect(parseDateText('19.13.2026', false)).toBeNull();
    expect(parseDateText('19.10.0099', false)).toBeNull();
    expect(parseDateText('19.10.2026 24:00', true)).toBeNull();
    expect(parseDateText('19.10.2026 12:60', true)).toBeNull();
    expect(parseDateText('19.10.2026', true)).toBeNull();
    expect(parseDateText('19.10.2026 12:30', false)).toBeNull();
  });
});

describe('monthGrid', () => {
  it('starts on the Monday of the week with the 1st and spans six weeks', () => {
    const grid = monthGrid(2026, 9); // October 2026 starts on Thursday
    expect(grid).toHaveLength(42);
    expect(grid[0]).toEqual(new Date(2026, 8, 28));
    expect(grid[3]).toEqual(new Date(2026, 9, 1));
    expect(grid[41]).toEqual(new Date(2026, 10, 8));
  });

  it('has no leading days when the 1st is a Monday', () => {
    expect(monthGrid(2026, 5)[0]).toEqual(new Date(2026, 5, 1)); // June 2026
  });
});

describe('date range text', () => {
  it('expands partial range input into a visible edit mask', () => {
    expect(expandDateRangeEditMask('', false)).toBe(`__.__.____${DATE_RANGE_SEPARATOR}__.__.____`);
    expect(expandDateRangeEditMask('12', false)).toBe(`12.__.____${DATE_RANGE_SEPARATOR}__.__.____`);
  });

  it('masks two dates with a separator', () => {
    expect(maskDateRangeText('01032025', false)).toBe('01.03.2025');
    expect(maskDateRangeText('0103202507032025', false)).toBe('01.03.2025 — 07.03.2025');
  });

  it('masks each side on its own when the range separator is present', () => {
    expect(maskDateRangeText(' — 28.11.2026', false)).toBe(' — 28.11.2026');
    expect(maskDateRangeText('0 — 28.11.2026', false)).toBe('0 — 28.11.2026');
    expect(maskDateRangeText('01121984 — 28.11.2026', false)).toBe('01.12.1984 — 28.11.2026');
  });

  it('removes the last digit on backspace across sides and separators', () => {
    expect(backspaceDateRangeText('01.03.2025 — 07.03.2025', false)).toBe('01.03.2025 — 07.03.202');
    expect(backspaceDateRangeText('01.03.2025 — ', false)).toBe('01.03.202 — ');
    expect(backspaceDateRangeText(' — 28.11.2026', false)).toBe(' — 28.11.2026');
    expect(backspaceDateRangeText('', false)).toBe('');
  });

  it('parses optional sides and normalizes order', () => {
    expect(parseDateRangeText('', false)).toEqual({ from: null, to: null });
    expect(parseDateRangeText('__.__.____ — __.__.____', false)).toEqual({ from: null, to: null });
    expect(parseDateRangeText('01.03.2025', false)).toEqual({
      from: new Date(2025, 2, 1),
      to: null,
    });
    expect(parseDateRangeText('01.03.2025 — __.__.____', false)).toEqual({
      from: new Date(2025, 2, 1),
      to: null,
    });
    expect(parseDateRangeText('__.__.____ — 28.11.2026', false)).toEqual({
      from: null,
      to: new Date(2026, 10, 28),
    });
    expect(parseDateRangeText('01.03.2025 — 07.__.____', false)).toBeNull();
    expect(parseDateRangeText('01.03.2025 — 07.03.2025', false)).toEqual({
      from: new Date(2025, 2, 1),
      to: new Date(2025, 2, 7),
    });
    expect(parseDateRangeText('07.03.2025 — 01.03.2025', false)).toEqual({
      from: new Date(2025, 2, 1),
      to: new Date(2025, 2, 7),
    });
  });
});

describe('slot mask editing', () => {
  const dateTimeTemplate = dateMaskTemplate(true);
  const rangeTemplate = dateRangeMaskTemplate(false);

  it('replaces a selected day without shifting month, year, or time', () => {
    const step1 = insertDateMaskDigits('14.12.2026 10:00', dateTimeTemplate, 0, 2, '1');
    expect(step1).toEqual({ value: '1_.12.2026 10:00', caret: 1 });

    const step2 = insertDateMaskDigits(step1.value, dateTimeTemplate, step1.caret, step1.caret, '2');
    expect(step2).toEqual({ value: '12.12.2026 10:00', caret: 3 });
  });

  it('clears only the selected date part when retyping the date while keeping time', () => {
    const step1 = insertDateMaskDigits('14.12.2026 10:00', dateTimeTemplate, 0, 10, '0');
    expect(step1).toEqual({ value: '0_.__.____ 10:00', caret: 1 });

    const done = insertDateMaskDigits(step1.value, dateTimeTemplate, step1.caret, step1.caret, '5012027');
    expect(done).toEqual({ value: '05.01.2027 10:00', caret: 11 });
  });

  it('overwrites digits in place without selection and skips separators', () => {
    const step1 = insertDateMaskDigits('14.12.2026 10:00', dateTimeTemplate, 2, 2, '0');
    expect(step1).toEqual({ value: '14.02.2026 10:00', caret: 4 });

    const atEnd = insertDateMaskDigits('14.12.2026 10:00', dateTimeTemplate, 16, 16, '9');
    expect(atEnd).toEqual({ value: '14.12.2026 10:00', caret: 16 });
  });

  it('clears selected or preceding slots on backspace without shifting remaining digits', () => {
    expect(backspaceDateMask('14.12.2026 10:00', dateTimeTemplate, 0, 2)).toEqual({
      value: '__.12.2026 10:00',
      caret: 0,
    });
    expect(backspaceDateMask('14.12.2026 10:00', dateTimeTemplate, 3, 3)).toEqual({
      value: '1_.12.2026 10:00',
      caret: 1,
    });
    expect(backspaceDateMask('14.12.2026 10:00', dateTimeTemplate, 0, 0)).toEqual({
      value: '14.12.2026 10:00',
      caret: 0,
    });
  });

  it('clears selected or current slot on delete without shifting remaining digits', () => {
    expect(deleteDateMask('14.12.2026 10:00', dateTimeTemplate, 0, 2)).toEqual({
      value: '__.12.2026 10:00',
      caret: 0,
    });
    expect(deleteDateMask('14.12.2026 10:00', dateTimeTemplate, 2, 2)).toEqual({
      value: '14._2.2026 10:00',
      caret: 3,
    });
  });

  it('reconciles paste and cut input events against the previous slot mask', () => {
    expect(applyDateMaskInput('14.12.2026 10:00', '12.12.2026 10:00', dateTimeTemplate, 2)).toEqual({
      value: '12.12.2026 10:00',
      caret: 3,
    });
    expect(applyDateMaskInput('14.12.2026 10:00', '.12.2026 10:00', dateTimeTemplate, 0)).toEqual({
      value: '__.12.2026 10:00',
      caret: 0,
    });
    expect(
      applyDateMaskInput('__.__.____ — __.__.____', ' — 28.11.2026', rangeTemplate, 13, {
        isRange: true,
        withTime: false,
      })
    ).toEqual({
      value: '__.__.____ — 28.11.2026',
      caret: 0,
    });
  });
});

describe('isSameDay', () => {
  it('ignores the time of day', () => {
    expect(isSameDay(new Date(2026, 9, 19, 1), new Date(2026, 9, 19, 23))).toBe(true);
    expect(isSameDay(new Date(2026, 9, 19), new Date(2026, 9, 20))).toBe(false);
  });
});

describe('isDayInsideRangeHighlight', () => {
  const oct = (day: number): Date => new Date(2026, 9, day);

  it('highlights strictly before «До» when only the upper bound is set', () => {
    const to = oct(15);
    expect(isDayInsideRangeHighlight(oct(14), null, to)).toBe(true);
    expect(isDayInsideRangeHighlight(oct(15), null, to)).toBe(false);
    expect(isDayInsideRangeHighlight(oct(16), null, to)).toBe(false);
  });

  it('highlights strictly after «От» when only the lower bound is set', () => {
    const from = oct(14);
    expect(isDayInsideRangeHighlight(oct(13), from, null)).toBe(false);
    expect(isDayInsideRangeHighlight(oct(14), from, null)).toBe(false);
    expect(isDayInsideRangeHighlight(oct(15), from, null)).toBe(true);
  });

  it('highlights the interior of a closed range', () => {
    const from = oct(7);
    const to = oct(16);
    expect(isDayInsideRangeHighlight(oct(7), from, to)).toBe(false);
    expect(isDayInsideRangeHighlight(oct(10), from, to)).toBe(true);
    expect(isDayInsideRangeHighlight(oct(16), from, to)).toBe(false);
  });
});
