import { Directive, inject, input, TemplateRef } from '@angular/core';
import type { Observable } from 'rxjs';

export interface StTreeNodeContext<T> {
  $implicit: T;
  /** Depth, root nodes are `0`. */
  level: number;
  expanded: boolean;
  expandable: boolean;
  /** Children of this node are being loaded (`loadChildren`). */
  loading: boolean;
}

/**
 * Row content of a tree node:
 * `<ng-template [stTreeNode]="loadChildren" let-node let-level="level">…</ng-template>`.
 * Bind the same `loadChildren` as the tree has: it is only a type hint, it lets the template know the node type.
 */
@Directive({ selector: 'ng-template[stTreeNode]' })
export class StTreeNode<T = unknown> {
  public readonly stTreeNode =
    input.required<(parent: T | null) => Observable<T[]>>();

  public readonly template =
    inject<TemplateRef<StTreeNodeContext<T>>>(TemplateRef);

  // Angular template type-checking hook: the parameters are used only as types.
  public static ngTemplateContextGuard<T>(
    _directive: StTreeNode<T>,

    _context: unknown
  ): _context is StTreeNodeContext<T> {
    return true;
  }
}
