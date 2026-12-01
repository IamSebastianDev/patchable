import { $unsafeHtml, mount } from '@grainular/nord';
import { afterEach, expect, test, vi } from 'vitest';
import '@patchable/ui/theme.css';
import FirstPatchLesson from '../../src/first-patch/first-patch-lesson.component';
import '../../src/site.css';

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  document.body.replaceChildren();
});

const showLesson = (lesson = 'utilities') => {
  const host = document.createElement('div');
  // The page gives a lesson a column of a definite height to fill.
  host.style.cssText = 'display: flex; flex-direction: column; height: 700px';
  document.body.replaceChildren(host);
  // Aurora hydrates Markdown children as an HTML fragment, after the parent node exists.
  const children = $unsafeHtml(`<div data-aurora-content>
    <style>.application-content [data-aurora-content] > * + * { margin-block-start: 1rem; }</style>
    <section data-tutorial-step><h2>Listen</h2><p>Start with a tone.</p></section>
    <section data-tutorial-step><h2>Patch</h2><p>Connect a cable.</p></section>
    <section data-tutorial-step><h2>Explore</h2><p>Try another waveform.</p></section>
  </div>`);
  dispose = mount(
    () =>
      FirstPatchLesson({
        lesson,
        children,
        next: {
          path: '/docs/first-patch/making-sound',
          label: 'Next lesson',
          title: 'Make a sound',
        },
      }),
    { to: host },
  );
  return host;
};

test('advances Markdown steps without recreating the rack or resetting a changed knob', async () => {
  const host = showLesson();
  await vi.waitUntil(() => host.querySelector('.first-patch-steps[data-ready]') !== null);
  const panels = [...host.querySelectorAll<HTMLElement>('[data-tutorial-step]')];
  expect(panels.map((panel) => getComputedStyle(panel).display !== 'none')).toEqual([
    true,
    false,
    false,
  ]);

  const rack = host.querySelector('[data-rack-case]');
  const knob = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
    (button) => button.textContent?.trim() === 'Frequency',
  )!;
  const before = knob.getAttribute('style');
  knob.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
  await vi.waitFor(() => expect(knob.getAttribute('style')).not.toBe(before));
  const changed = knob.getAttribute('style');
  const { top } = panels[0]!.getBoundingClientRect();

  host.querySelector<HTMLButtonElement>('button[data-part="step-forward"]')!.click();
  await vi.waitFor(() => expect(panels[1]?.dataset['active']).toBe('true'));
  expect(host.querySelector('[data-rack-case]')).toBe(rack);
  expect(knob.getAttribute('style')).toBe(changed);
  expect(panels[1]!.getBoundingClientRect().top).toBe(top);
});

test('allows every step without completing a patch and offers the next lesson at the end', async () => {
  const host = showLesson();
  await vi.waitUntil(() => host.querySelector('.first-patch-steps[data-ready]') !== null);
  const back = host.querySelector<HTMLButtonElement>('button[data-part="step-back"]')!;
  expect(back.disabled).toBe(true);
  expect(host.textContent).toContain('Step 1 of 3');
  expect(host.querySelector('[data-part="step-forward"] svg path')?.namespaceURI).toBe(
    'http://www.w3.org/2000/svg',
  );
  const next = host.querySelector<HTMLButtonElement>('button[data-part="step-forward"]')!;
  next.click();
  await vi.waitFor(() =>
    expect(host.querySelectorAll<HTMLElement>('[data-tutorial-step]')[1]?.dataset['active']).toBe(
      'true',
    ),
  );
  next.click();
  await vi.waitFor(() =>
    expect(host.querySelectorAll<HTMLElement>('[data-tutorial-step]')[2]?.dataset['active']).toBe(
      'true',
    ),
  );
  expect(getComputedStyle(next).display).toBe('none');
  expect(back.disabled).toBe(false);
  expect(host.textContent).toContain('Step 3 of 3');
  const link = host.querySelector<HTMLAnchorElement>('a[data-part="lesson-forward"]')!;
  expect(getComputedStyle(link).display).not.toBe('none');
  expect(link.getAttribute('href')).toBe('/docs/first-patch/making-sound');
  expect(host.querySelector('[data-slot="micro"]')?.getAttribute('data-powered')).toBe('false');

  // Any step can be returned to, directly from its mark.
  host.querySelector<HTMLButtonElement>('button[title="Listen"]')!.click();
  await vi.waitFor(() => expect(back.disabled).toBe(true));
});

test('resets the rack without leaving the step', async () => {
  const host = showLesson('making-sound');
  await vi.waitUntil(() => host.querySelector('.first-patch-steps[data-ready]') !== null);
  const knob = () =>
    [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (button) => button.textContent?.trim() === 'Frequency',
    )!;
  const before = knob().getAttribute('style');
  knob().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
  await vi.waitFor(() => expect(knob().getAttribute('style')).not.toBe(before));

  host.querySelector<HTMLButtonElement>('button[data-part="step-forward"]')!.click();
  host.querySelector<HTMLButtonElement>('[data-part="reset-lesson"]')!.click();
  await vi.waitFor(() => expect(knob().getAttribute('style')).toBe(before));
  expect(host.querySelectorAll<HTMLElement>('[data-tutorial-step]')[1]?.dataset['active']).toBe(
    'true',
  );
});

/** Where a lesson put its instructions, relative to its rack. */
const place = (host: HTMLElement) => {
  const box = (selector: string) => host.querySelector(selector)!.getBoundingClientRect();
  const rack = box('.first-patch-rack');
  const card = box('.first-patch-instructions');
  return card.top >= rack.bottom ? 'below' : card.left >= rack.right ? 'beside' : 'overlapping';
};

test('puts instructions below a wide rack, shrunk to fit, and beside a narrow one', async () => {
  const wide = showLesson('sequencing');
  await vi.waitUntil(() => wide.querySelector('[data-part="stage"] > .rack') !== null);
  expect(place(wide)).toBe('below');
  const { zoom } = getComputedStyle(wide.querySelector('[data-part="stage"] > .rack')!);
  expect(Number(zoom)).toBeLessThan(1);

  dispose?.();
  const narrow = showLesson('utilities');
  narrow.style.width = '900px';
  await vi.waitUntil(() => narrow.querySelector('[data-part="stage"] > .rack') !== null);
  expect(place(narrow)).toBe('beside');
});

test('keeps panels where the cables expect them on a docs page', async () => {
  const host = showLesson();
  // The docs sidebar is what makes the site hand the page's styling back to Aurora.
  host.insertAdjacentHTML(
    'beforeend',
    '<aside class="aurora-sidebar"><nav class="aurora-navigation"></nav></aside>',
  );
  await vi.waitUntil(() => host.querySelector('.first-patch-steps[data-ready]') !== null);
  const slot = host.querySelector<HTMLElement>('[data-slot="micro"]')!;
  expect(slot.querySelector('section')!.offsetTop).toBe(0);
});
