import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StKitIcon } from './st-kit-icon.component';

@Component({
  imports: [StKitIcon],
  template: `<st-kit-icon name="xmark" size="l" />`,
})
class HostComponent {}

describe('StKitIcon', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  it('renders the glyph at the requested size', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('svg')).toBeTruthy();
    expect(el.querySelector('st-kit-icon')?.classList.contains('size-6')).toBe(true);
  });
});
