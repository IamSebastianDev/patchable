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

test('keeps the source menu and cable in sync across steps and a reset', async () => {
  const host = showLesson('making-sound');
  await vi.waitUntil(() => host.querySelector('.first-patch-steps[data-ready]') !== null);
  const select = host.querySelector<HTMLSelectElement>('select')!;
  expect(select.value).toBe('oscillator.sine');
  const path = () => host.querySelector('[data-cable="micro.output"]')?.getAttribute('d');
  const original = path();
  select.value = 'noise.pink';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await vi.waitFor(() => expect(path()).not.toBe(original));

  host.querySelector<HTMLButtonElement>('button[data-part="step-forward"]')!.click();
  await vi.waitFor(() =>
    expect(host.querySelectorAll<HTMLElement>('[data-tutorial-step]')[1]?.dataset['active']).toBe(
      'true',
    ),
  );
  expect(select.value).toBe('noise.pink');
  host.querySelector<HTMLButtonElement>('[data-part="reset-lesson"]')!.click();
  await vi.waitFor(() => expect(select.value).toBe('oscillator.sine'));
  expect(host.querySelectorAll<HTMLElement>('[data-tutorial-step]')[1]?.dataset['active']).toBe(
    'true',
  );
});

test('shrinks the rack so it shares the screen with its instructions', async () => {
  const host = showLesson('sequencing');
  const rack = () => host.querySelector<HTMLElement>('[data-part="stage"] > .rack')!;
  const layout = () => host.querySelector<HTMLElement>('.first-patch-workspace')!.dataset['layout'];
  await vi.waitFor(() => expect(layout()).toBe('below'));
  expect(Number(rack().style.zoom)).toBeLessThan(1);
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
