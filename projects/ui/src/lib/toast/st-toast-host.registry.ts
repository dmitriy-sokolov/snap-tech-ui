import type { ComponentRef } from '@angular/core';

import type { StToastHost } from './st-toast-host.component';

let mountHost: (() => void) | null = null;
let provideStToastCallCount = 0;
let hostRef: ComponentRef<StToastHost> | null = null;
let warnedMissingProvide = false;

export const registerStToastHostMount = (factory: () => void): void => {
  provideStToastCallCount += 1;

  if (provideStToastCallCount > 1) {
    console.warn(
      '[@snap-tech/ui] provideStToast() was registered more than once. '
        + 'Only one document toast host is used.'
    );
  } else {
    mountHost = factory;
  }
};

export const ensureStToastHostMounted = (): void => {
  if (mountHost) {
    mountHost();
  } else if (!warnedMissingProvide) {
    warnedMissingProvide = true;
    console.warn(
      '[@snap-tech/ui] StToastService was used before provideStToast(). '
        + 'Notifications will not be shown.'
    );
  }
};

export const stToastHostRef = (): ComponentRef<StToastHost> | null => hostRef;

export const setStToastHostRef = (ref: ComponentRef<StToastHost> | null): void => {
  hostRef = ref;
};

/** @internal Vitest only — module singleton state. */
export const resetStToastHostRegistryForTests = (): void => {
  mountHost = null;
  provideStToastCallCount = 0;
  hostRef = null;
  warnedMissingProvide = false;
  document.body.querySelectorAll('st-toast-host').forEach((node) => node.remove());
};
