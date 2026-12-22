/** How the month grid paints days (display only, not committed filter state). */
export type DayMarks =
  | { mode: 'single'; selected: Date | null }
  | { mode: 'range'; from: Date | null; to: Date | null };
