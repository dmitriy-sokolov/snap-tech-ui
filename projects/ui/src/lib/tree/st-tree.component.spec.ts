import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, of, Subject, throwError } from 'rxjs';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { StTree } from './st-tree.component';
import { StTreeNode } from './st-tree-node.directive';

interface Item {
  id: number;
  parentId: number | null;
  name: string;
}

const item = (id: number, parentId: number | null, name: string): Item => ({
  id,
  parentId,
  name,
});

const ITEMS: Item[] = [
  item(1, null, 'Основной'),
  item(2, 1, 'Субсчёт'),
  item(3, null, 'Другой'),
];

@Component({
  imports: [StTree, StTreeNode],
  template: `
    <st-tree
      [loadChildren]="load()"
      [hasChildren]="hasChildren"
      [nodeKey]="key"
      [(selectedKey)]="selectedKey"
    >
      <ng-template
        let-node
        let-level="level"
        let-loading="loading"
        [stTreeNode]="load()"
      >
        <span class="row" [class.loading]="loading" [attr.data-level]="level">{{
          node.name
        }}</span>
      </ng-template>
      <span stTreeLoading class="roots-loading">…</span>
    </st-tree>
  `,
})
class HostComponent {
  public readonly tree = viewChild.required(StTree<Item>);
  public readonly items = signal<Item[]>(ITEMS);
  public readonly requests: Array<number | null> = [];
  /** Replaced by tests to make the next responses slow or failing. */
  public response:
    ((parent: Item | null, items: Item[]) => Observable<Item[]>) | null = null;

  public readonly load = signal((parent: Item | null): Observable<Item[]> => {
    this.requests.push(parent?.id ?? null);
    const items = this.items().filter(
      (candidate) => candidate.parentId === (parent?.id ?? null)
    );
    return this.response ? this.response(parent, items) : of(items);
  });
  public readonly hasChildren = (node: Item): boolean =>
    node.id === 1 || node.id === 2;
  public readonly key = (node: Item): number => node.id;
  public selectedKey: number | null = null;

  /** A new loader function means «the data changed». */
  public dataChanged(items: Item[]): void {
    this.items.set(items);
    const previous = this.load();
    this.load.set((parent) => previous(parent));
  }
}

describe('StTree', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: stKitI18nTestProviders });
  });

  const create = async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    return fixture;
  };

  const rows = (root: HTMLElement): string[] =>
    Array.from(root.querySelectorAll('.row')).map(
      (row) => row.textContent?.trim() ?? ''
    );

  const toggle = (root: HTMLElement): HTMLButtonElement | null =>
    root.querySelector<HTMLButtonElement>('.st-tree__toggle');

  it('asks for the roots with null and loads nothing else until a node is expanded', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;

    expect(fixture.componentInstance.requests).toEqual([null]);
    expect(rows(root)).toEqual(['Основной', 'Другой']);
    expect(root.querySelectorAll('.st-tree__toggle')).toHaveLength(1);
    expect(root.querySelectorAll('.st-tree__toggle-spacer')).toHaveLength(1);
  });

  it('loads children on the first expansion and reports the level', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;

    toggle(root)?.click();
    await fixture.whenStable();

    expect(rows(root)).toEqual(['Основной', 'Субсчёт', 'Другой']);
    expect(root.querySelectorAll('.row')[1].getAttribute('data-level')).toBe(
      '1'
    );
    expect(toggle(root)?.getAttribute('aria-expanded')).toBe('true');
  });

  it('reuses loaded children when a node is collapsed and expanded again', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;

    toggle(root)?.click();
    await fixture.whenStable();
    toggle(root)?.click();
    await fixture.whenStable();
    expect(rows(root)).toEqual(['Основной', 'Другой']);
    toggle(root)?.click();
    await fixture.whenStable();

    expect(rows(root)).toEqual(['Основной', 'Субсчёт', 'Другой']);
    expect(fixture.componentInstance.requests).toEqual([null, 1]);
  });

  it('shows the roots loading slot until the roots arrive', async () => {
    const response = new Subject<Item[]>();
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.response = () => response;
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelector('.roots-loading')).not.toBeNull();
    expect(root.querySelector('st-tree')?.getAttribute('aria-busy')).toBe(
      'true'
    );

    response.next([ITEMS[0]]);
    response.complete();
    await fixture.whenStable();

    expect(root.querySelector('.roots-loading')).toBeNull();
    expect(rows(root)).toEqual(['Основной']);
  });

  it('marks the node as loading until its children arrive', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    const response = new Subject<Item[]>();
    fixture.componentInstance.response = () => response;

    toggle(root)?.click();
    await fixture.whenStable();
    expect(root.querySelector('.row.loading')?.textContent?.trim()).toBe(
      'Основной'
    );
    expect(root.querySelector('st-loader-spinner')).not.toBeNull();

    response.next([ITEMS[1]]);
    response.complete();
    await fixture.whenStable();

    expect(root.querySelector('.row.loading')).toBeNull();
    expect(root.querySelector('st-loader-spinner')).toBeNull();
    expect(rows(root)).toEqual(['Основной', 'Субсчёт', 'Другой']);
  });

  it('turns a node into a leaf when nothing was loaded', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    fixture.componentInstance.response = () => of([]);

    toggle(root)?.click();
    await fixture.whenStable();

    expect(toggle(root)).toBeNull();
  });

  it('collapses the node when loading fails and retries on the next expansion', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    fixture.componentInstance.response = () =>
      throwError(() => new Error('boom'));

    toggle(root)?.click();
    await fixture.whenStable();
    expect(rows(root)).toEqual(['Основной', 'Другой']);
    expect(toggle(root)?.getAttribute('aria-expanded')).toBe('false');

    fixture.componentInstance.response = null;
    toggle(root)?.click();
    await fixture.whenStable();

    expect(rows(root)).toEqual(['Основной', 'Субсчёт', 'Другой']);
    expect(fixture.componentInstance.requests).toEqual([null, 1, 1]);
  });

  it('reload loads the children of an expanded node again', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    toggle(root)?.click();
    await fixture.whenStable();

    fixture.componentInstance.items.set([...ITEMS, item(4, 1, 'Ещё')]);
    fixture.componentInstance.tree().reload(ITEMS[0]);
    await fixture.whenStable();

    expect(rows(root)).toEqual(['Основной', 'Субсчёт', 'Ещё', 'Другой']);
    expect(fixture.componentInstance.requests).toEqual([null, 1, 1]);
  });

  it('reloads the roots and the expanded nodes when the loader changes, keeping the expansion', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    toggle(root)?.click();
    await fixture.whenStable();
    fixture.componentInstance.requests.length = 0;

    fixture.componentInstance.dataChanged([
      item(1, null, 'Основной'),
      item(2, 1, 'Субсчёт 2'),
      item(3, null, 'Другой'),
    ]);
    await fixture.whenStable();

    expect(rows(root)).toEqual(['Основной', 'Субсчёт 2', 'Другой']);
    expect(fixture.componentInstance.requests).toEqual([null, 1]);
  });

  it('forgets collapsed nodes when the loader changes', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    toggle(root)?.click();
    await fixture.whenStable();
    toggle(root)?.click();
    await fixture.whenStable();
    fixture.componentInstance.requests.length = 0;

    fixture.componentInstance.dataChanged([
      item(1, null, 'Основной'),
      item(2, 1, 'Новый'),
      item(3, null, 'Другой'),
    ]);
    await fixture.whenStable();
    expect(fixture.componentInstance.requests).toEqual([null]);

    toggle(root)?.click();
    await fixture.whenStable();

    expect(rows(root)).toEqual(['Основной', 'Новый', 'Другой']);
  });

  it('keeps the old rows until the new roots arrive', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    const response = new Subject<Item[]>();
    fixture.componentInstance.response = () => response;

    fixture.componentInstance.dataChanged(ITEMS);
    await fixture.whenStable();
    expect(rows(root)).toEqual(['Основной', 'Другой']);

    response.next([ITEMS[2]]);
    response.complete();
    await fixture.whenStable();

    expect(rows(root)).toEqual(['Другой']);
  });

  it('chooses a node on click and clears the choice on a second click', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    const nodes = (): HTMLElement[] => Array.from(root.querySelectorAll('.st-tree__node'));

    nodes()[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selectedKey).toBe(1);
    expect(nodes()[0].getAttribute('aria-selected')).toBe('true');
    expect(nodes()[1].getAttribute('aria-selected')).toBe('false');

    nodes()[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selectedKey).toBeNull();
    expect(nodes()[0].getAttribute('aria-selected')).toBe('false');
  });

  it('does not choose a node when its expand toggle is clicked', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;

    toggle(root)?.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selectedKey).toBeNull();
    expect(rows(root)).toEqual(['Основной', 'Субсчёт', 'Другой']);
  });

  it('chooses on Enter and does not change the choice when expanding', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    const node = root.querySelector('.st-tree__node') as HTMLElement;

    node.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.selectedKey).toBe(1);

    toggle(root)?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selectedKey).toBe(1);
    expect(rows(root)).toEqual(['Основной', 'Субсчёт', 'Другой']);
  });

  it('keeps the choice when the chosen node is collapsed', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    toggle(root)?.click();
    await fixture.whenStable();
    const child = Array.from(root.querySelectorAll('.st-tree__node'))[1] as HTMLElement;
    child.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selectedKey).toBe(2);

    toggle(root)?.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selectedKey).toBe(2);
    expect(rows(root)).toEqual(['Основной', 'Другой']);
  });

  it('marks the visible parent when the chosen node is inside a collapsed branch', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    const nodes = (): HTMLElement[] => Array.from(root.querySelectorAll('.st-tree__node'));

    toggle(root)?.click();
    await fixture.whenStable();
    nodes()[1].click();
    await fixture.whenStable();

    toggle(root)?.click();
    await fixture.whenStable();

    expect(nodes()[0].getAttribute('data-selection-anchor')).toBe('true');
    expect(nodes()[0].getAttribute('aria-selected')).toBe('false');
  });

  it('shows the full selection on the node when its branch is expanded', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    const nodes = (): HTMLElement[] => Array.from(root.querySelectorAll('.st-tree__node'));

    toggle(root)?.click();
    await fixture.whenStable();
    nodes()[1].click();
    await fixture.whenStable();

    expect(nodes()[1].getAttribute('aria-selected')).toBe('true');
    expect(nodes()[1].getAttribute('data-selection-anchor')).toBeNull();
    expect(nodes()[0].getAttribute('data-selection-anchor')).toBeNull();
  });

  it('expandAll loads and opens every level', async () => {
    const fixture = await create();
    const root: HTMLElement = fixture.nativeElement;
    fixture.componentInstance.items.set([...ITEMS, item(5, 2, 'Внучатый')]);

    fixture.componentInstance.tree().expandAll();
    await fixture.whenStable();

    expect(rows(root)).toEqual(['Основной', 'Субсчёт', 'Внучатый', 'Другой']);
  });
});
