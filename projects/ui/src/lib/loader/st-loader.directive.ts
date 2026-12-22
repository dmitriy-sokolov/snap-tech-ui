import {
  afterNextRender,
  ApplicationRef,
  booleanAttribute,
  computed,
  createComponent,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  Renderer2,
  signal,
} from '@angular/core';
import { StI18n } from '@snap-tech/i18n';

import { ST_KIT_I18N_KEYS } from '../i18n/kit-i18n.keys';
import { loaderAnchorName, nextLoaderHostToken } from './loader-anchor.util';
import { type StLoaderSize, StLoaderSpinner } from './st-loader-spinner.component';

@Directive({
  selector: '[stLoader]',
  host: {
    '[style.anchor-name]': 'anchorName',
    '[attr.aria-busy]': 'busyAttr()',
  },
})
export class StLoader {
  public readonly stLoader = input(false, { transform: booleanAttribute });
  /** When omitted, uses `kit.loader.label` from `@snap-tech/i18n`. */
  public readonly stLoaderLabel = input<string | undefined>(undefined);
  public readonly stLoaderSize = input<StLoaderSize>('m');

  private readonly i18n = inject(StI18n);
  private readonly defaultLoaderLabel = this.i18n.translateSignal(ST_KIT_I18N_KEYS.loader.label);
  private readonly effectiveLoaderLabel = computed(
    () => this.stLoaderLabel() ?? this.defaultLoaderLabel()
  );

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly appRef = inject(ApplicationRef);
  private readonly destroyRef = inject(DestroyRef);

  private readonly hostToken = nextLoaderHostToken();
  private readonly panelReady = signal(false);

  protected readonly anchorName = loaderAnchorName(this.hostToken);

  private panel: HTMLElement | null = null;
  private spinnerRef: ReturnType<typeof createComponent<StLoaderSpinner>> | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private boundSync: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      this.mountPanel();
      this.boundSync = () => this.syncPanelBounds();
      window.addEventListener('scroll', this.boundSync, true);
      window.addEventListener('resize', this.boundSync);
      this.panelReady.set(true);
    });

    effect(() => {
      if (this.panelReady()) {
        this.effectiveLoaderLabel();
        this.syncSpinnerInputs();

        const active = this.stLoader();
        const panel = this.panel;

        if (panel) {
          if (active) {
            this.syncPanelBounds();
            if (!panel.matches(':popover-open')) {
              panel.showPopover();
            }
          } else if (panel.matches(':popover-open')) {
            panel.hidePopover();
          }
        }
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.boundSync) {
        window.removeEventListener('scroll', this.boundSync, true);
        window.removeEventListener('resize', this.boundSync);
      }
      this.resizeObserver?.disconnect();
      if (this.panel?.matches(':popover-open')) {
        this.panel.hidePopover();
      }
      this.spinnerRef?.destroy();
      this.panel?.remove();
    });
  }

  protected busyAttr(): 'true' | null {
    return this.stLoader() ? 'true' : null;
  }

  private mountPanel(): void {
    const panel = this.renderer.createElement('div') as HTMLElement;
    this.renderer.addClass(panel, 'st-loader-popover');
    this.renderer.setAttribute(panel, 'popover', 'manual');
    this.renderer.setAttribute(panel, 'role', 'status');
    this.renderer.setAttribute(panel, 'aria-live', 'polite');

    this.renderer.appendChild(this.host.nativeElement, panel);

    const spinnerHost = this.renderer.createElement('div');
    this.renderer.appendChild(panel, spinnerHost);

    this.spinnerRef = createComponent(StLoaderSpinner, {
      environmentInjector: this.appRef.injector,
      hostElement: spinnerHost,
    });
    this.panel = panel;
    this.syncSpinnerInputs();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.stLoader()) {
          this.syncPanelBounds();
        }
      });
      this.resizeObserver.observe(this.host.nativeElement);
    }
  }

  private syncSpinnerInputs(): void {
    const spinnerRef = this.spinnerRef;

    if (spinnerRef) {
      spinnerRef.setInput('size', this.stLoaderSize());
      spinnerRef.setInput('label', this.effectiveLoaderLabel());
      spinnerRef.changeDetectorRef.detectChanges();
      this.panel?.setAttribute('aria-label', this.effectiveLoaderLabel());
    }
  }

  private syncPanelBounds(): void {
    const panel = this.panel;

    if (panel) {
      const rect = this.host.nativeElement.getBoundingClientRect();
      panel.style.top = `${rect.top}px`;
      panel.style.left = `${rect.left}px`;
      panel.style.width = `${rect.width}px`;
      panel.style.height = `${rect.height}px`;
    }
  }
}
