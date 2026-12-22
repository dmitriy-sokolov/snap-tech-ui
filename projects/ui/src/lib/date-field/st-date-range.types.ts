/** Inclusive date range; `null` boundary — no limit on that side. */
export interface DateRangeFilter {
  from: Date | null;
  to: Date | null;
}

export const emptyDateRangeFilter = (): DateRangeFilter => ({ from: null, to: null });
