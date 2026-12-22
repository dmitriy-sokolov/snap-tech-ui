import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { stubDialogApi } from './dialog-test-utils';
import { StDialog } from './st-dialog.component';

@Component({
  imports: [StDialog],
  template: `
    <st-dialog title="Удалить?" [open]="open()" (closed)="open.set(false); closedCount.update((n) => n + 1)">
      <p class="body">Текст</p>
      <button stDialogActions class="action" type="button">ОК</button>
    </st-dialog>
  `,
})
class HostComponent {
  public readonly open = signal(false);
  public readonly closedCount = signal(0);
}

describe('StDialog', () => {
  beforeEach(() => {
    stubDialogApi();
    TestBed.configureTestingModule({ providers: [...stKitI18nTestProviders] });
  });

  const setup = async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    return { fixture, dialog };
  };

  it('is closed until opened and projects title, body and actions', async () => {
    const { fixture, dialog } = await setup();

    expect(dialog.hasAttribute('open')).toBe(false);
    expect(dialog.querySelector('.st-panel__title')?.textContent).toContain('Удалить?');
    expect(dialog.querySelector('.body')).not.toBeNull();
    expect(dialog.querySelector('.st-dialog__actions .action')).not.toBeNull();
    expect(dialog.getAttribute('aria-label')).toBe('Удалить?');
    expect(fixture.componentInstance.closedCount()).toBe(0);
  });

  it('opens modally when open becomes true and closes when it becomes false', async () => {
    const { fixture, dialog } = await setup();

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(true);

    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('emits closed when the dialog closes itself (Esc)', async () => {
    const { fixture, dialog } = await setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    dialog.close();

    expect(fixture.componentInstance.closedCount()).toBe(1);
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('closes on backdrop click but not on content click', async () => {
    const { fixture, dialog } = await setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    dialog.querySelector<HTMLElement>('.body')?.click();
    expect(dialog.hasAttribute('open')).toBe(true);

    dialog.click();
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(fixture.componentInstance.closedCount()).toBe(1);
  });
});
