import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { StButton } from '../button/st-button.directive';
import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StKitIcon } from '../icon/st-kit-icon.component';

type StPaginatorBlock = { readonly kind: 'page'; readonly page: number } | { readonly kind: 'ellipsis' };

/**
 * Page switcher for a server-paged list: range text + first/prev/page numbers/next/last
 * (known total) or prev/next (total unknown).
 */
@Component({
  selector: 'st-paginator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StButton, StKitIcon],
  templateUrl: './st-paginator.component.html',
})
export class StPaginator {
  private readonly i18n = inject(StI18n);

  private static readonly nearPageDelta = 2;

  protected readonly previousLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.paginator.previous
  );
  protected readonly nextLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.paginator.next);
  protected readonly firstLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.paginator.first);
  protected readonly lastLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.paginator.last);

  /** Zero-based page index. */
  public readonly page = model(0);
  public readonly perPage = input.required<number>();
  /**
   * When set — total item count; full navigation (page numbers, first/last).
   * When omitted — only prev/next using `hasNext`.
   */
  public readonly total = input<number | undefined>(undefined);
  /**
   * Used only when `total` is omitted: whether another page exists after the current one.
   * Ignored when `total` is set (`hasNext` is derived from total).
   */
  public readonly hasNext = input(false, { transform: booleanAttribute });

  private readonly totalResolved = computed(() => this.total());

  private readonly from = computed(() => {
    const totalVal = this.totalResolved();
    let from: number;
    if (totalVal === undefined) {
      from = (this.page() * this.perPage()) + 1;
    } else {
      from = totalVal === 0 ? 0 : (this.page() * this.perPage()) + 1;
    }
    return from;
  });

  private readonly to = computed(() => {
    const totalVal = this.totalResolved();
    let toVal: number;
    if (totalVal === undefined) {
      const start = (this.page() * this.perPage()) + 1;
      toVal = start + this.perPage() - 1;
    } else {
      toVal = Math.min((this.page() + 1) * this.perPage(), totalVal);
    }
    return toVal;
  });

  protected readonly isTotalKnown = computed(() => this.totalResolved() !== undefined);

  protected readonly rangeLabel = computed(() => {
    let label: string;
    if (this.isTotalKnown()) {
      label = this.i18n.translateSignal(ST_KIT_I18N_KEYS.paginator.range, {
        from: this.from(),
        to: this.to(),
        total: this.totalResolved() ?? 0,
      })();
    } else {
      label = this.i18n.translateSignal(ST_KIT_I18N_KEYS.paginator.rangeUnknownTotal, {
        from: this.from(),
        to: this.to(),
      })();
    }
    return label;
  });

  protected readonly hasPrevious = computed(() => this.page() > 0);

  protected readonly hasNextPage = computed(() => {
    const totalVal = this.totalResolved();
    return totalVal === undefined ? this.hasNext() : this.to() < totalVal;
  });

  protected readonly hasFirst = computed(() => this.isTotalKnown() && this.hasPrevious());
  protected readonly hasLast = computed(
    () => this.isTotalKnown() && this.totalPages() > 0 && this.page() < this.totalPages() - 1
  );

  protected readonly totalPages = computed(() => {
    const totalVal = this.totalResolved();
    let pages = 0;
    if (totalVal !== undefined && totalVal > 0 && this.perPage() > 0) {
      pages = Math.ceil(totalVal / this.perPage());
    }
    return pages;
  });

  protected readonly currentPageOneBased = computed(() => this.page() + 1);

  protected readonly pageBlocks = computed((): readonly StPaginatorBlock[] => {
    let blocks: StPaginatorBlock[] = [];
    if (this.isTotalKnown()) {
      const totalPg = this.totalPages();
      const current = this.currentPageOneBased();
      const delta = StPaginator.nearPageDelta;
      if (totalPg > 0) {
        if (totalPg <= 7) {
          for (let p = 1; p <= totalPg; p++) {
            blocks.push({ kind: 'page', page: p });
          }
        } else {
          const range = new Set<number>();
          range.add(1);
          range.add(totalPg);
          for (let i = 1; i <= totalPg; i++) {
            if (i === 1 || i === totalPg || (i >= current - delta && i <= current + delta)) {
              range.add(i);
            }
          }

          const sorted = [...range].sort((a, b) => a - b);
          const built: StPaginatorBlock[] = [];
          for (let i = 0; i < sorted.length; i++) {
            const p = sorted[i];
            const prev = sorted[i - 1];
            if (i > 0 && prev !== undefined && p - prev > 1) {
              built.push({ kind: 'ellipsis' });
            }
            built.push({ kind: 'page', page: p });
          }
          blocks = built;
        }
      }
    }
    return blocks;
  });

  protected first(): void {
    this.page.set(0);
  }

  protected last(): void {
    const tp = this.totalPages();
    if (tp > 0) {
      this.page.set(tp - 1);
    }
  }

  protected goToPage(oneBased: number): void {
    const tp = this.totalPages();
    const next = Math.min(Math.max(1, oneBased), tp) - 1;
    this.page.set(next);
  }

  protected previous(): void {
    this.page.update((p) => p - 1);
  }

  protected next(): void {
    this.page.update((p) => p + 1);
  }
}
