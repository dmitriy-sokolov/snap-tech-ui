import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { provideStToast } from './provide-st-toast';
import { StToastService } from './st-toast.service';
import {
  registerStToastHostMount,
  resetStToastHostRegistryForTests,
} from './st-toast-host.registry';

describe('StToastService', () => {
  beforeEach(() => {
    resetStToastHostRegistryForTests();
    registerStToastHostMount(() => undefined);
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders, provideStToast()],
    });
  });

  it('queues messages and dismisses by id', () => {
    const service = TestBed.inject(StToastService);
    service.show({ kind: 'info', message: 'Первая' });
    expect(service.messages().length).toBe(1);

    const id = service.messages()[0].id;
    service.dismiss(id);
    expect(service.messages().length).toBe(0);
  });

  it('bumps layer tick on show', () => {
    const service = TestBed.inject(StToastService);
    const before = service.layerTick();
    service.error('Сбой');
    expect(service.layerTick()).toBe(before + 1);
  });
});
