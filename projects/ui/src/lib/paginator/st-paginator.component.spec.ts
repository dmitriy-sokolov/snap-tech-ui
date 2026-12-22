import { TestBed } from '@angular/core/testing';

import { stKitI18nTestProviders } from '../i18n/st-kit-i18n-test.providers';
import { StPaginator } from './st-paginator.component';

describe('StPaginator', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...stKitI18nTestProviders],
    });
  });

  const createTotalKnown = async (page: number, perPage: number, total: number) => {
    const fixture = TestBed.createComponent(StPaginator);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('perPage', perPage);
    fixture.componentRef.setInput('total', total);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    return { fixture, root };
  };

  const createTotalUnknown = async (page: number, perPage: number, hasNext: boolean) => {
    const fixture = TestBed.createComponent(StPaginator);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('perPage', perPage);
    fixture.componentRef.setInput('hasNext', hasNext);
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  };

  const iconOnlyButtons = (root: HTMLElement): HTMLButtonElement[] =>
    Array.from(root.querySelectorAll<HTMLButtonElement>('button[st-button]'));

  it('shows the range of the current page when total is known', async () => {
    const { root } = await createTotalKnown(1, 50, 120);

    expect(root.textContent).toContain('51–100 из 120');
  });

  it('clamps the range on the last page and shows zeros for an empty list', async () => {
    expect((await createTotalKnown(2, 50, 120)).root.textContent).toContain('101–120 из 120');
    expect((await createTotalKnown(0, 50, 0)).root.textContent).toContain('0–0 из 0');
  });

  it('disables previous on the first page and next on the last (total known)', async () => {
    const first = await createTotalKnown(0, 50, 120);
    const firstButtons = iconOnlyButtons(first.root);
    expect(firstButtons[0]?.disabled).toBe(true);
    expect(firstButtons[1]?.disabled).toBe(true);
    expect(firstButtons[firstButtons.length - 2]?.disabled).toBe(false);
    expect(firstButtons[firstButtons.length - 1]?.disabled).toBe(false);

    const last = await createTotalKnown(2, 50, 120);
    const lastButtons = iconOnlyButtons(last.root);
    expect(lastButtons[0]?.disabled).toBe(false);
    expect(lastButtons[1]?.disabled).toBe(false);
    expect(lastButtons[lastButtons.length - 2]?.disabled).toBe(true);
    expect(lastButtons[lastButtons.length - 1]?.disabled).toBe(true);
  });

  it('moves between pages through the page model', async () => {
    const { fixture, root } = await createTotalKnown(0, 50, 120);
    const buttons = iconOnlyButtons(root);
    const [, , nextByChevron, last] = buttons;

    nextByChevron?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.page()).toBe(1);

    const previous = buttons[1];
    previous?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.page()).toBe(0);

    last?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.page()).toBe(2);
  });

  it('shows range without total when total is unknown', async () => {
    const { root } = await createTotalUnknown(0, 25, true);
    expect(root.textContent).toContain('1–25');
    expect(root.textContent).not.toContain('из');
  });

  it('uses hasNext only when total is omitted', async () => {
    const noNext = await createTotalUnknown(1, 10, false);
    const noNextButtons = iconOnlyButtons(noNext.root);
    expect(noNextButtons[noNextButtons.length - 1]?.disabled).toBe(true);

    const withNext = await createTotalUnknown(1, 10, true);
    const withNextButtons = iconOnlyButtons(withNext.root);
    expect(withNextButtons[withNextButtons.length - 1]?.disabled).toBe(false);
  });

  it('jumps to a page by number when total is known', async () => {
    const { fixture, root } = await createTotalKnown(0, 10, 100);
    const pageThree = Array.from(root.querySelectorAll('button[type="button"]')).find(
      (el) => el.textContent?.trim() === '3'
    );
    expect(pageThree).toBeTruthy();
    pageThree?.dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    expect(fixture.componentInstance.page()).toBe(2);
  });

  it('first and last jump to edges', async () => {
    const { fixture, root } = await createTotalKnown(5, 10, 100);
    const buttons = iconOnlyButtons(root);
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    first?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.page()).toBe(0);
    last?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.page()).toBe(9);
  });
});
