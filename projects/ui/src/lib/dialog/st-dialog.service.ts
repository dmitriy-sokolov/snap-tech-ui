import { DOCUMENT } from '@angular/common';
import {
  ApplicationRef,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
} from '@angular/core';
import { Observable } from 'rxjs';

import { StConfirmDialog } from './st-confirm-dialog.component';
import type { StConfirmOptions } from './st-dialog.types';

@Injectable()
export class StDialogService {
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  /**
   * Opens a modal confirmation. Emits `true` on confirm, `false` on cancel, Esc or backdrop click,
   * then completes. Unsubscribing before the answer closes the dialog.
   */
  public confirm(options: StConfirmOptions): Observable<boolean> {
    return new Observable<boolean>((subscriber) => {
      const ref = createComponent(StConfirmDialog, { environmentInjector: this.injector });
      ref.setInput('options', options);
      this.appRef.attachView(ref.hostView);
      this.document.body.appendChild(ref.location.nativeElement);

      const subscription = ref.instance.resolved.subscribe((result) => {
        subscriber.next(result);
        subscriber.complete();
      });

      return () => {
        subscription.unsubscribe();
        ref.destroy();
      };
    });
  }
}
