import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StTabs } from './st-tabs.component';

@Component({
  imports: [StTabs],
  template: `<st-tabs [items]="items" [(active)]="active" />`,
})
class HostComponent {
  public items = [
    { id: 'overview', label: 'Обзор' },
    { id: 'operations', label: 'Операции' },
  ];
  public active = 'overview';
}

describe('StTabs', () => {
  it('marks the active tab and switches on click', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const tabs = () => Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

    expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
    tabs()[1].click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.active).toBe('operations');
    expect(tabs()[1].getAttribute('aria-selected')).toBe('true');
  });
});
