import { CdkTree, CdkTreeModule } from '@angular/cdk/tree';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StI18n } from '@snap-tech/i18n';
import { finalize, Observable, Subject, takeUntil } from 'rxjs';

import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StLoaderSpinner } from '../loader/st-loader-spinner.component';
import { StTreeNode } from './st-tree-node.directive';

const ROOT_KEY = Symbol('st-tree-root');

/**
 * Tree with a single source of data: `loadChildren(parent)`. `null` asks for the root nodes,
 * a node asks for its children (on its first expansion). Data already in memory is returned with `of(...)`.
 *
 * Loaded children are kept by `nodeKey` together with the expansion. A new `loadChildren` function
 * (e.g. from a `computed` over the source data) means «the data changed»: the roots and the expanded
 * nodes are loaded again while the old rows stay on screen until the new ones arrive.
 */
@Component({
  selector: 'st-tree',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkTreeModule, NgTemplateOutlet, StLoaderSpinner],
  host: { '[attr.aria-busy]': 'rootsLoading()' },
  templateUrl: './st-tree.component.html',
})
export class StTree<T> {
  private readonly i18n = inject(StI18n);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly expandLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.tree.expand
  );
  protected readonly collapseLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.tree.collapse
  );
  protected readonly loadingLabel = this.i18n.translateSignal(
    ST_KIT_I18N_KEYS.loader.label
  );

  /**
   * `null` — root nodes, otherwise the children of the given node.
   * On error the node collapses: reporting the error is up to the caller.
   */
  public readonly loadChildren =
    input.required<(parent: T | null) => Observable<T[]>>();
  /**
   * Whether a not yet loaded node has children (shows the toggle).
   * Without it every not yet loaded node is expandable until a load returns nothing.
   */
  public readonly hasChildren = input<(node: T) => boolean>();
  /** Stable node identity (e.g. entity id); defaults to the node reference. */
  public readonly nodeKey = input<(node: T) => unknown>((node) => node);
  /**
   * Key of the chosen node (`nodeKey`), or `null`. Survives collapsing: a hidden node stays chosen.
   * A second click or Enter on the same node clears the choice.
   */
  public readonly selectedKey = model<unknown | null>(null);

  protected readonly nodeDef = contentChild.required<StTreeNode<T>>(StTreeNode);
  private readonly tree = viewChild<CdkTree<T, unknown>>(CdkTree);

  private readonly loaded = signal<ReadonlyMap<unknown, T[]>>(new Map());
  private readonly loadingKeys = signal<ReadonlySet<unknown>>(new Set());
  /** Bumps when expansion changes so selection-anchor reacts without a signal on CDK state. */
  private readonly layoutEpoch = signal(0);
  private readonly reset$ = new Subject<void>();

  protected readonly rootsLoading = computed(
    () => this.loadingKeys().has(ROOT_KEY) && !this.loaded().has(ROOT_KEY)
  );

  /** Child key → parent key (`null` for roots), rebuilt from every `loadChildren` bucket. */
  private readonly parentKeyByChild = computed(() => {
    const map = new Map<unknown, unknown | null>();
    const keyFn = this.nodeKey();
    for (const [bucketKey, children] of this.loaded()) {
      const parentKey = bucketKey === ROOT_KEY ? null : bucketKey;
      for (const child of children) {
        map.set(keyFn(child), parentKey);
      }
    }
    return map;
  });

  /** A new array on every load makes cdk rebuild the flat list with the freshly loaded children. */
  protected readonly dataSource = computed(() => [
    ...(this.loaded().get(ROOT_KEY) ?? []),
  ]);

  protected readonly trackByNode = (_index: number, node: T): unknown =>
    this.nodeKey()(node);
  protected readonly expansionKey = (node: T): unknown => this.nodeKey()(node);

  protected readonly children = (node: T): T[] =>
    this.loaded().get(this.nodeKey()(node)) ?? [];

  constructor() {
    effect(() => {
      this.loadChildren();
      untracked(() => {
        this.reset$.next();
        this.loaded.set(this.expandedBranches());
        this.load(null);
      });
    });
    this.destroyRef.onDestroy(() => this.reset$.complete());
  }

  protected expandable(node: T): boolean {
    const loadedChildren = this.loaded().get(this.nodeKey()(node));
    return loadedChildren
      ? loadedChildren.length > 0
      : (this.hasChildren()?.(node) ?? true);
  }

  protected loading(node: T): boolean {
    return this.loadingKeys().has(this.nodeKey()(node));
  }

  protected onExpandedChange(node: T, expanded: boolean): void {
    if (expanded && !this.loaded().has(this.nodeKey()(node))) {
      this.load(node);
    }
    this.layoutEpoch.update((epoch) => epoch + 1);
  }

  protected isSelected(node: T): boolean {
    return Object.is(this.selectedKey(), this.nodeKey()(node));
  }

  protected isSelectionAnchor(node: T): boolean {
    const anchor = this.selectionAnchorKey();
    return anchor !== null && Object.is(this.nodeKey()(node), anchor);
  }

  private readonly selectionAnchorKey = computed(() => {
    this.layoutEpoch();
    this.loaded();
    this.parentKeyByChild();
    let anchor: unknown | null = null;
    const selected = this.selectedKey();
    if (selected != null) {
      let current = this.nodeByKey(selected);
      if (current && !this.isNodeVisible(current)) {
        while (current) {
          const parentId = this.resolveParentKey(current);
          if (parentId !== undefined && parentId != null) {
            const parent = this.nodeByKey(parentId);
            if (parent) {
              if (this.isNodeVisible(parent)) {
                anchor = this.nodeKey()(parent);
                current = null;
              } else {
                current = parent;
              }
            } else {
              current = null;
            }
          } else {
            current = null;
          }
        }
      }
    }
    return anchor;
  });

  /** Click or Enter on the row chooses it; a second time clears the choice. The expand toggle does neither. */
  protected onNodeActivate(node: T, event: Event): void {
    const target = event.target;
    const fromToggle = target instanceof Element && target.closest('.st-tree__toggle');
    if (!fromToggle) {
      if (event instanceof KeyboardEvent) {
        event.preventDefault();
      }
      const key = this.nodeKey()(node);
      this.selectedKey.set(Object.is(this.selectedKey(), key) ? null : key);
    }
  }

  /** Expands every level, loading what is not loaded yet (with a server loader that is the whole tree). */
  public expandAll(): void {
    this.expandBranch(null);
  }

  /** Loads the children of a node again if it is expanded, otherwise forgets them. */
  public reload(node: T): void {
    if (this.isExpanded(node)) {
      this.load(node);
    } else {
      this.loaded.update((map) => {
        const next = new Map(map);
        next.delete(this.nodeKey()(node));
        return next;
      });
    }
  }

  private isExpanded(node: T): boolean {
    return this.tree()?.isExpanded(node) ?? false;
  }

  private nodeByKey(key: unknown): T | null {
    const match = (node: T): boolean => Object.is(this.nodeKey()(node), key);
    let found: T | null = null;
    for (const children of this.loaded().values()) {
      const hit = children.find(match);
      if (hit) {
        found = hit;
        break;
      }
    }
    return found;
  }

  private resolveParentKey(node: T): unknown | null | undefined {
    return this.parentKeyByChild().get(this.nodeKey()(node));
  }

  private isNodeVisible(node: T): boolean {
    const parentId = this.resolveParentKey(node);
    let visible = false;
    if (parentId !== undefined) {
      if (parentId == null) {
        visible = this.dataSource().some((root) =>
          Object.is(this.nodeKey()(root), this.nodeKey()(node))
        );
      } else {
        const parent = this.nodeByKey(parentId);
        if (parent && this.isNodeVisible(parent) && this.isExpanded(parent)) {
          visible = true;
        }
      }
    }
    return visible;
  }

  private keyOf(parent: T | null): unknown {
    return parent === null ? ROOT_KEY : this.nodeKey()(parent);
  }

  /** Loaded children of the roots and of the expanded nodes below them; the rest is stale after a data change. */
  private expandedBranches(): Map<unknown, T[]> {
    const kept = new Map<unknown, T[]>();
    const visit = (parent: T | null): void => {
      const key = this.keyOf(parent);
      const children = this.loaded().get(key);
      if (children) {
        kept.set(key, children);
        children.filter((child) => this.isExpanded(child)).forEach(visit);
      }
    };
    visit(null);
    return kept;
  }

  private expandBranch(parent: T | null): void {
    const expandChildren = (children: T[]): void => {
      for (const child of children) {
        if (this.expandable(child)) {
          this.tree()?.expand(child);
          this.expandBranch(child);
        }
      }
    };
    const children = this.loaded().get(this.keyOf(parent));
    if (children) {
      expandChildren(children);
    } else {
      this.load(parent, expandChildren);
    }
  }

  private load(parent: T | null, onLoaded?: (children: T[]) => void): void {
    const key = this.keyOf(parent);
    if (!this.loadingKeys().has(key)) {
      this.loadingKeys.update((keys) => new Set(keys).add(key));
      this.loadChildren()(parent)
        .pipe(
          finalize(() =>
            this.loadingKeys.update((keys) => {
              const next = new Set(keys);
              next.delete(key);
              return next;
            })
          ),
          takeUntil(this.reset$),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe({
          next: (children) => {
            this.loaded.update((map) => new Map(map).set(key, children));
            // Expansion outlives the data: bring back what was open before a reload.
            children
              .filter((child) => this.isExpanded(child))
              .forEach((child) => this.load(child));
            onLoaded?.(children);
          },
          error: () => {
            if (parent !== null) {
              this.tree()?.collapse(parent);
            }
          },
        });
    }
  }
}
