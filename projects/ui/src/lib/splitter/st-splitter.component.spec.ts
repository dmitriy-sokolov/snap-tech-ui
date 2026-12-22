import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { StSplitter } from './st-splitter.component';
import { StSplitterPane } from './st-splitter-pane.component';

@Component({
  imports: [StSplitter, StSplitterPane],
  template: `
    <st-splitter orientation="horizontal" class="h-64">
      <st-splitter-pane [size]="200">Nav</st-splitter-pane>
      <st-splitter-pane [flex]="true">Main</st-splitter-pane>
    </st-splitter>
  `,
})
class HostComponent {}

describe('StSplitter', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  it('renders panes and gutter', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const panes = fixture.nativeElement.querySelectorAll('st-splitter-pane');
    expect(panes.length).toBe(2);
    expect(fixture.nativeElement.querySelector('.st-splitter-gutter__handle')).toBeTruthy();
  });

  it('shows bordered gutter by default', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const splitter: HTMLElement = fixture.nativeElement.querySelector('st-splitter');
    expect(splitter.classList.contains('st-splitter--no-border')).toBe(false);
  });

  it('keeps a sized pane from shrinking when the flex pane has wide content', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const panes = fixture.nativeElement.querySelectorAll('st-splitter-pane') as NodeListOf<HTMLElement>;
    expect(panes[0].style.flexGrow).toBe('0');
    expect(panes[0].style.flexShrink).toBe('0');
    expect(panes[0].style.width).toBe('200px');
    expect(panes[1].style.flexGrow).toBe('1');
    expect(panes[1].style.flexShrink).toBe('1');
    expect(panes[1].style.flexBasis).toBe('0%');
  });

  it('updates pane width from pointer drag using session baseline', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const splitter = fixture.debugElement.query(
      (el) => el.componentInstance instanceof StSplitter
    ).componentInstance as StSplitter;
    const navPane: HTMLElement = fixture.nativeElement.querySelector('st-splitter-pane');
    const applyResizeMove = (splitter as unknown as { applyResizeMove(e: { clientX: number }): void })
      .applyResizeMove.bind(splitter);

    splitter.beginResize(0, {
      clientX: 100,
      clientY: 0,
      pointerId: 1,
      preventDefault: () => undefined,
      currentTarget: document.createElement('button'),
    } as unknown as PointerEvent);

    applyResizeMove({ clientX: 120 });
    fixture.detectChanges();
    expect(navPane.style.width).toBe('220px');

    applyResizeMove({ clientX: 130 });
    fixture.detectChanges();
    expect(navPane.style.width).toBe('230px');
  });
});
