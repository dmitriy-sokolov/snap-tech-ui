import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { StButton } from '../button/st-button.directive';
import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StDialog } from './st-dialog.component';
import type { StConfirmOptions } from './st-dialog.types';

/** Created by `StDialogService.confirm`; not part of the public API. */
@Component({
  selector: 'st-confirm-dialog',
  imports: [StDialog, StButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './st-confirm-dialog.component.html',
})
export class StConfirmDialog {
  private readonly i18n = inject(StI18n);

  public readonly options = input.required<StConfirmOptions>();
  public readonly resolved = output<boolean>();

  protected readonly open = signal(true);
  protected readonly defaultConfirmLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dialog.confirm);
  protected readonly defaultCancelLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.dialog.cancel);

  private readonly dialog = viewChild.required(StDialog);

  private done = false;

  protected finish(result: boolean): void {
    if (!this.done) {
      this.done = true;
      this.open.set(false);
      // The host destroys this component as soon as it gets the answer: close first to restore focus.
      this.dialog().close();
      this.resolved.emit(result);
    }
  }
}
