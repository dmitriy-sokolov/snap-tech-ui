import { type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { StDialogService } from './st-dialog.service';

/** Registers `StDialogService` (not `providedIn: 'root'`, like `provideStToast`). */
export const provideStDialog = (): EnvironmentProviders => makeEnvironmentProviders([StDialogService]);
