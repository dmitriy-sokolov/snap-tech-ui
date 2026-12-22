export interface StBreadcrumb {
  readonly id: string;
  readonly label: string;
  /** Ancestor button; without it the item is text. The last item is always the current page. */
  readonly navigable?: boolean;
}
