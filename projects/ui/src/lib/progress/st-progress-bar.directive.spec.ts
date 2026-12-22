import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { StProgressBar } from './st-progress-bar.directive';

@Component({
  imports: [StProgressBar],
  template: `<progress stProgressBar size="s"></progress>`,
})
class Host {}

describe('StProgressBar', () => {
  it('marks the host as st-progress-bar size s', () => {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const progress = fixture.nativeElement.querySelector('progress');
    expect(progress?.classList.contains('st-progress-bar')).toBe(true);
    expect(progress?.getAttribute('data-size')).toBe('s');
  });
});
