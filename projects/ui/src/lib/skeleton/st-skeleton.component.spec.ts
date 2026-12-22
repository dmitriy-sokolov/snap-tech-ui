import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StSkeleton } from './st-skeleton.component';

@Component({
  imports: [StSkeleton],
  template: `
    <st-skeleton class="default" />
    <st-skeleton class="sized" width="40%" height="2rem" />
  `,
})
class HostComponent {}

describe('StSkeleton', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
  });

  it('is hidden from assistive technologies', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('.default');
    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.classList.contains('st-skeleton')).toBe(true);
  });

  it('uses full width and 1rem height by default', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('.default');
    expect(host.style.width).toBe('100%');
    expect(host.style.height).toBe('1rem');
  });

  it('applies custom width and height', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('.sized');
    expect(host.style.width).toBe('40%');
    expect(host.style.height).toBe('2rem');
  });
});
