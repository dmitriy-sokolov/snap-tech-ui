import { DOCUMENT } from '@angular/common';
import {
  ApplicationRef,
  createComponent,
  ENVIRONMENT_INITIALIZER,
  EnvironmentInjector,
  type EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

import { StToastService } from './st-toast.service';
import { StToastHost } from './st-toast-host.component';
import { registerStToastHostMount, setStToastHostRef, stToastHostRef } from './st-toast-host.registry';

const mountToastHost = (
  appRef: ApplicationRef,
  envInjector: EnvironmentInjector,
  document: Document
): void => {
  if (!stToastHostRef()) {
    const hostRef = createComponent(StToastHost, { environmentInjector: envInjector });
    appRef.attachView(hostRef.hostView);
    const root = document.body;
    if (root) {
      root.appendChild(hostRef.location.nativeElement);
    }
    setStToastHostRef(hostRef);
  }
};

export const provideStToast = (): EnvironmentProviders =>
  makeEnvironmentProviders([
    StToastService,
    {
      provide: ENVIRONMENT_INITIALIZER,
      multi: true,
      useValue: () => {
        const appRef = inject(ApplicationRef);
        const envInjector = inject(EnvironmentInjector);
        const document = inject(DOCUMENT);
        registerStToastHostMount(() => {
          mountToastHost(appRef, envInjector, document);
        });
      },
    },
  ]);
