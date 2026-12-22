import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StBreadcrumbs } from './st-breadcrumbs.component';
import type { StBreadcrumb } from './st-breadcrumbs.types';

@Component({
  imports: [StBreadcrumbs],
  template: `<st-breadcrumbs [items]="items" />`,
})
class TextTrailComponent {
  public readonly items: StBreadcrumb[] = [
    { id: 'portfolios', label: 'Портфели' },
    { id: 'bonds', label: 'Облигации' },
  ];
}

@Component({
  imports: [StBreadcrumbs],
  template: `<st-breadcrumbs [items]="items" (itemClick)="clicked.push($event)" />`,
})
class HostComponent {
  public items: StBreadcrumb[] = [
    { id: 'list', label: 'Портфели', navigable: true },
    { id: 'form', label: 'Облигации', navigable: true },
    { id: 'account', label: 'Новый счёт' },
  ];
  public readonly clicked: string[] = [];
}

describe('StBreadcrumbs', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  const create = async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    return { fixture, root };
  };

  it('renders ancestors as buttons and the last item as the current page', async () => {
    const { root } = await create();

    const buttons = Array.from(root.querySelectorAll('button')).map((button) => button.textContent?.trim());
    expect(buttons).toEqual(['Портфели', 'Облигации']);
    const current = root.querySelector('[aria-current="page"]');
    expect(current?.textContent?.trim()).toBe('Новый счёт');
    expect(current?.tagName).toBe('SPAN');
  });

  it('renders an item without navigable as text', async () => {
    const fixture = TestBed.createComponent(TextTrailComponent);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelectorAll('button')).toHaveLength(0);
    expect(root.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('Облигации');
  });

  it('emits itemClick with id of an ancestor', async () => {
    const { fixture, root } = await create();

    root.querySelectorAll('button')[1].click();

    expect(fixture.componentInstance.clicked).toEqual(['form']);
  });
});
