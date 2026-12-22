import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StFieldControl } from './st-field-control.directive';

@Component({
  imports: [StFieldControl],
  template: `<input st-field-control fieldSize="m" [fieldInvalid]="true" />`,
})
class HostComponent {}

describe('StFieldControl', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
  });

  it('applies layout classes to the host input', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.className).toContain('h-8');
    expect(input.className).toContain('rounded-st-control');
  });
});
