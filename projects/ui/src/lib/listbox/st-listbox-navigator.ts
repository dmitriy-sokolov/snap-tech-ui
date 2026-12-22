import { signal } from '@angular/core';

import type { StDropdown } from './st-dropdown.directive';
import type { StListboxOption } from './st-listbox-option.types';

export interface StListboxNavigatorOptions<T> {
  dropdown: StDropdown;
  options: () => readonly StListboxOption<T>[];
  /** Index of the current value, `-1` if none: the list opens on it. */
  selectedIndex: () => number;
  pick: (index: number) => void;
  /** The control takes typed text: Space, Home and End stay with the text. */
  textual?: boolean;
}

/** Keyboard model of a listbox whose focus stays on the field (`aria-activedescendant`). */
export class StListboxNavigator<T> {
  public readonly activeIndex = signal(-1);

  constructor(private readonly config: StListboxNavigatorOptions<T>) {}

  public open(): void {
    this.config.dropdown.show();
    const selected = this.config.selectedIndex();
    this.activeIndex.set(selected >= 0 ? selected : this.edge('first'));
  }

  /** Points at the first enabled option, e.g. after the options were replaced. */
  public reset(): void {
    this.activeIndex.set(this.edge('first'));
  }

  public hover(index: number): void {
    if (!this.config.options()[index]?.disabled) {
      this.activeIndex.set(index);
    }
  }

  public keydown(event: KeyboardEvent): void {
    const open = this.config.dropdown.open();
    const active = this.activeIndex();
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (open) {
          this.move(event.key === 'ArrowDown' ? 1 : -1);
        } else {
          this.open();
        }
        break;
      case 'Home':
      case 'End':
        if (open && !this.config.textual) {
          event.preventDefault();
          this.activeIndex.set(this.edge(event.key === 'Home' ? 'first' : 'last'));
        }
        break;
      case 'Enter':
      case ' ':
        if (event.key === ' ' && this.config.textual) {
          break;
        }
        if (open && active >= 0) {
          event.preventDefault();
          this.config.pick(active);
        } else if (!this.config.textual) {
          event.preventDefault();
          this.open();
        }
        break;
    }
  }

  private move(step: 1 | -1): void {
    const options = this.config.options();
    const current = this.activeIndex();
    const startIndex = step === 1 ? -1 : options.length;
    let next = current < 0 ? startIndex : current;
    do {
      next += step;
    } while (next >= 0 && next < options.length && options[next].disabled);
    if (next >= 0 && next < options.length) {
      this.activeIndex.set(next);
    }
  }

  private edge(edge: 'first' | 'last'): number {
    const options = this.config.options();
    const indexes = options.map((_, index) => index).filter((index) => !options[index].disabled);
    return indexes.length === 0 ? -1 : indexes[edge === 'first' ? 0 : indexes.length - 1];
  }
}
