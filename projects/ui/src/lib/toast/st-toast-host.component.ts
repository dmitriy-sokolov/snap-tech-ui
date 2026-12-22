import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  Injector,
  runInInjectionContext,
  viewChild,
} from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { StToastService } from './st-toast.service';

@Component({
  selector: 'st-toast-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './st-toast-host.component.html',
})
export class StToastHost {
  private readonly i18n = inject(StI18n);

  protected readonly toast = inject(StToastService);
  protected readonly toastService = this.toast;
  protected readonly regionLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.toast.region);
  protected readonly dismissLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.toast.dismiss);

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly injector = inject(Injector);

  constructor() {
    afterNextRender(() => {
      runInInjectionContext(this.injector, () => {
        effect(() => {
          this.toast.messages();
          this.toast.layerTick();

          const panel = this.panel().nativeElement;
          const hasItems = this.toast.messages().length > 0;

          if (hasItems) {
            if (panel.matches(':popover-open')) {
              panel.hidePopover();
            }
            panel.showPopover();
          } else if (panel.matches(':popover-open')) {
            panel.hidePopover();
          }
        });
      });
    });
  }
}
