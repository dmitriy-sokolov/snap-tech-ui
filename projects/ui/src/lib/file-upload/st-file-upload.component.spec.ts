import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { StFileUpload } from './st-file-upload.component';

describe('StFileUpload', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  it('binds selected file to the field', () => {
    TestBed.runInInjectionContext(() => {
      const model = signal<{ file: File | null }>({ file: null });
      const uploadForm = form(model, () => undefined);

      const fixture = TestBed.createComponent(StFileUpload);
      fixture.componentRef.setInput('field', uploadForm.file);
      fixture.detectChanges();

      const file = new File(['x'], 'report.csv', { type: 'text/csv' });
      fixture.componentInstance['selectFiles']([file]);
      fixture.detectChanges();

      expect(uploadForm.file().value()).toBe(file);
      expect(fixture.nativeElement.textContent).toContain('report');
    });
  });
});
