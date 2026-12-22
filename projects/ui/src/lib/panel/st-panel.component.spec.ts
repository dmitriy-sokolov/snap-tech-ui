import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StPanel } from './st-panel.component';
import { StPanelHeaderActions } from './st-panel-header-actions.directive';
import { StPanelHeaderLeading } from './st-panel-header-leading.directive';
import { StPanelHeaderMain } from './st-panel-header-main.directive';

@Component({
  imports: [StPanel],
  template: `
    <st-panel title="Заголовок" subtitle="Подзаголовок">
      <p class="body">Тело</p>
    </st-panel>
  `,
})
class HostComponent {}

@Component({
  imports: [StPanel, StPanelHeaderLeading, StPanelHeaderActions],
  template: `
    <st-panel title="Панель">
      <button type="button" class="back" stPanelHeaderLeading>Назад</button>
      <button type="button" class="save" stPanelHeaderActions>Сохранить</button>
      <p class="body">Тело</p>
    </st-panel>
  `,
})
class HostWithToolbarComponent {}

@Component({
  imports: [StPanel, StPanelHeaderMain],
  template: `
    <st-panel subtitle="Подзаголовок">
      <nav stPanelHeaderMain class="crumbs">Портфели / Облигации</nav>
      <p class="body">Тело</p>
    </st-panel>
  `,
})
class HostWithHeadingComponent {}

describe('StPanel', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
  });

  it('renders title, subtitle and projected content', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('st-panel');
    expect(host.querySelector('.st-panel__title')?.textContent).toBe('Заголовок');
    expect(host.querySelector('.st-panel__subtitle')?.textContent).toBe('Подзаголовок');
    expect(host.querySelector('.body')?.textContent).toBe('Тело');
  });

  it('keeps the full subtitle in a tooltip since the line is truncated by CSS', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const subtitle: HTMLElement = fixture.nativeElement.querySelector('.st-panel__subtitle');
    expect(subtitle.getAttribute('title')).toBe('Подзаголовок');
  });

  it('projects leading and header actions into the header row', () => {
    const fixture = TestBed.createComponent(HostWithToolbarComponent);
    fixture.detectChanges();

    const header = fixture.nativeElement.querySelector('.st-panel__header-row');
    expect(header).toBeTruthy();
    expect(header.querySelector('.st-panel__header-leading .back')?.textContent).toBe('Назад');
    expect(header.querySelector('.st-panel__header-actions .save')?.textContent).toBe('Сохранить');
  });

  it('projects a custom heading into the title slot', () => {
    const fixture = TestBed.createComponent(HostWithHeadingComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('st-panel');
    expect(host.querySelector('.st-panel__title')).toBeNull();
    expect(host.querySelector('.st-panel__header-main .crumbs')?.textContent).toBe(
      'Портфели / Облигации'
    );
    expect(host.querySelector('.st-panel__subtitle')?.textContent).toBe('Подзаголовок');
  });
});
