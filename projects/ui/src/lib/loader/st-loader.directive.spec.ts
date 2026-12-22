import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { StLoader } from './st-loader.directive';

@Component({
  imports: [StLoader],
  template: `<div stLoaderLabel="Идёт сохранение" [stLoader]="loading()">Content</div>`,
})
class HostComponent {
  public readonly loading = signal(false);
}

describe('StLoader', () => {
  beforeEach(() => {
    if (!HTMLElement.prototype.showPopover) {
      HTMLElement.prototype.showPopover = function showPopover(this: HTMLElement): void {
        this.setAttribute('data-popover-open', '');
      };
      HTMLElement.prototype.hidePopover = function hidePopover(this: HTMLElement): void {
        this.removeAttribute('data-popover-open');
      };
    }
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  it('sets aria-busy on host when active', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const host: HTMLDivElement = fixture.nativeElement.querySelector('div');
    expect(host.getAttribute('aria-busy')).toBeNull();

    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('.st-loader-popover')).toBeTruthy();
  });
});
