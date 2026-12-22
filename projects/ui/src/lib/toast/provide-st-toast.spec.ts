import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { provideStToast } from './provide-st-toast';
import { StToastService } from './st-toast.service';
import { resetStToastHostRegistryForTests } from './st-toast-host.registry';

describe('provideStToast', () => {
  beforeEach(() => {
    resetStToastHostRegistryForTests();
  });

  it('registers host mount on first show', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders, provideStToast()],
    });

    TestBed.inject(StToastService).info('Привет');
    expect(document.body.querySelector('st-toast-host')).toBeTruthy();

    warn.mockRestore();
  });

  it('warns when provideStToast is registered twice', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders, provideStToast(), provideStToast()],
    });

    TestBed.inject(StToastService);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('provideStToast() was registered more than once')
    );

    warn.mockRestore();
  });
});
