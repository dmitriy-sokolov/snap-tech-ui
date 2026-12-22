import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { stubDialogApi } from './dialog-test-utils';
import { provideStDialog } from './provide-st-dialog';
import { StDialogService } from './st-dialog.service';
import type { StConfirmOptions } from './st-dialog.types';

describe('StDialogService.confirm', () => {
  let service: StDialogService;

  beforeEach(() => {
    stubDialogApi();
    TestBed.configureTestingModule({ providers: [...stKitI18nTestProviders, provideStDialog()] });
    service = TestBed.inject(StDialogService);
  });

  afterEach(() => {
    document.body.querySelectorAll('st-confirm-dialog').forEach((element) => element.remove());
  });

  const open = async (
    options: StConfirmOptions = { title: 'Удалить портфель?', message: 'Действие необратимо.' }
  ) => {
    const results: boolean[] = [];
    let completed = false;
    const subscription = service.confirm(options).subscribe({
      next: (value) => results.push(value),
      complete: () => (completed = true),
    });
    await TestBed.inject(ApplicationRef).whenStable();
    return { results, subscription, isCompleted: () => completed };
  };

  const buttons = () =>
    Array.from(document.body.querySelectorAll<HTMLButtonElement>('st-confirm-dialog button'));

  it('shows title, message and default labels, cancel first', async () => {
    await open();

    const dialog = document.body.querySelector('st-confirm-dialog dialog') as HTMLDialogElement;
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.textContent).toContain('Удалить портфель?');
    expect(dialog.textContent).toContain('Действие необратимо.');
    expect(buttons().map((button) => button.textContent?.trim())).toEqual(['Отмена', 'Подтвердить']);
  });

  it('emits true on confirm, completes and removes the dialog', async () => {
    const { results, isCompleted } = await open();

    buttons()[1].click();

    expect(results).toEqual([true]);
    expect(isCompleted()).toBe(true);
    expect(document.body.querySelector('st-confirm-dialog')).toBeNull();
  });

  it.each([
    ['confirm', 1],
    ['cancel', 0],
  ])('closes the native dialog while it is still attached on %s (so focus is restored)', async (_name, index) => {
    const original = HTMLDialogElement.prototype.close;
    const attachedOnClose: boolean[] = [];
    const closeSpy = vi
      .spyOn(HTMLDialogElement.prototype, 'close')
      .mockImplementation(function closeSpyImpl(this: HTMLDialogElement) {
        attachedOnClose.push(this.isConnected);
        original.call(this);
      });
    await open();

    buttons()[index].click();

    expect(attachedOnClose).toEqual([true]);
    closeSpy.mockRestore();
  });

  it('emits false on cancel', async () => {
    const { results } = await open();

    buttons()[0].click();

    expect(results).toEqual([false]);
  });

  it('emits false on Esc / backdrop (dialog close)', async () => {
    const { results } = await open();

    (document.body.querySelector('st-confirm-dialog dialog') as HTMLDialogElement).close();

    expect(results).toEqual([false]);
  });

  it('removes the dialog when unsubscribed before an answer', async () => {
    const { results, subscription } = await open();

    subscription.unsubscribe();

    expect(results).toEqual([]);
    expect(document.body.querySelector('st-confirm-dialog')).toBeNull();
  });

  it('uses custom labels', async () => {
    await open({ title: 'T', message: 'M', confirmLabel: 'Удалить', cancelLabel: 'Оставить' });

    expect(buttons().map((button) => button.textContent?.trim())).toEqual(['Оставить', 'Удалить']);
  });

  it('makes only the confirm button red when danger is set', async () => {
    await open({ title: 'T', message: 'M', danger: true });

    const [cancel, confirm] = buttons();
    expect(confirm.className).toContain('bg-st-status-alarm');
    expect(cancel.className).not.toContain('bg-st-status-alarm');
  });

  it('keeps the confirm button primary by default', async () => {
    await open();

    expect(buttons()[1].className).not.toContain('bg-st-status-alarm');
  });
});
